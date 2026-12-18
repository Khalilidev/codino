"""Bounded scalar interpreter. Never compiles or evaluates student code."""
import ast
import math
import operator as op
import re
from typing import Literal
from pydantic import BaseModel as Model, ConfigDict, Field, FiniteFloat, model_validator

class BaseModel(Model):
    model_config=ConfigDict(extra="forbid",allow_inf_nan=False)

def branch(s):
    s=s.strip().lower()
    if s in ('بله','yes','true','درست','1','۱','١'):return 'بله'
    if s in ('خیر','نه','no','false','نادرست','0','۰','٠'):return 'خیر'
    return s

class Node(BaseModel):
    id: str = Field(pattern=r'^[\w-]{1,48}$')
    type: Literal['start','end','io','decision','process']
    text: str = Field(max_length=220)

class Edge(BaseModel):
    source: str = Field(alias='from', max_length=48)
    to: str = Field(max_length=48)
    label: str = Field(default='', max_length=30)

class Diagram(BaseModel):
    nodes: list[Node] = Field(max_length=120)
    edges: list[Edge] = Field(max_length=240)
    inputs: list[FiniteFloat] = Field(default_factory=list,max_length=100)
    revision: int = Field(ge=1)

class Case(BaseModel):
    inputs: list[FiniteFloat | str] = Field(max_length=100)
    outputs: list[FiniteFloat | str] = Field(min_length=1,max_length=32)

    @model_validator(mode='after')
    def bounds(self):
        for v in self.inputs+self.outputs:
            scalar(v)
        return self

class Question(BaseModel):
    title: str = Field(min_length=2,max_length=140)
    body: str = Field(min_length=8,max_length=6000)
    level: Literal['easy','medium','hard']
    category: str = Field(max_length=64)
    cases: list[Case] = Field(min_length=3,max_length=20)

    @model_validator(mode='after')
    def distinct(self):
        if not self.title.strip() or not self.body.strip() or len({tuple(c.inputs) for c in self.cases})!=len(self.cases):
            raise ValueError('عنوان، متن و ورودی‌های متمایز لازم است')
        return self

def scalar(v):
    if type(v) is str and len(v)<=150:
        return v
    if type(v) in (int,float) and abs(v)<=10**14:
        return v
    raise ValueError('مقدار نامعتبر یا خارج از محدوده است.')

OPS={ast.Add:op.add,ast.Sub:op.sub,ast.Mult:op.mul,ast.Div:op.truediv,
     ast.FloorDiv:op.floordiv,ast.Mod:op.mod,ast.Eq:op.eq,ast.NotEq:op.ne,
     ast.Lt:op.lt,ast.Gt:op.gt,ast.LtE:op.le,ast.GtE:op.ge}
NAME=r'[a-zA-Z][a-zA-Z0-9_]{0,23}'

def expression(text):
    try:
        tree=ast.parse(text.strip(),mode='eval').body
    except (SyntaxError,ValueError,RecursionError):
        raise ValueError('عبارت را بررسی کنید. برای برابری از == استفاده کنید.')
    if len(list(ast.walk(tree)))>50:
        raise ValueError('عبارت را کوتاه‌تر کنید.')
    def build(n):
        if isinstance(n,ast.Name) and re.fullmatch(NAME,n.id):
            return lambda d:d[n.id]
        if isinstance(n,ast.Constant):
            v=scalar(n.value)
            return lambda d:v
        if isinstance(n,ast.UnaryOp) and isinstance(n.op,(ast.USub,ast.UAdd,ast.Not)):
            f=build(n.operand)
            fn={ast.USub:op.neg,ast.UAdd:op.pos,ast.Not:op.not_}[type(n.op)]
            return lambda d:fn(f(d))
        if isinstance(n,ast.BoolOp):
            fs=list(map(build,n.values))
            fn=all if isinstance(n.op,ast.And) else any
            return lambda d:fn(f(d) for f in fs)
        if isinstance(n,ast.Compare) and len(n.ops)==1 and type(n.ops[0]) in OPS:
            a,b,fn=build(n.left),build(n.comparators[0]),OPS[type(n.ops[0])]
            return lambda d:fn(a(d),b(d))
        if isinstance(n,ast.BinOp) and type(n.op) in OPS:
            a,b,fn=build(n.left),build(n.right),OPS[type(n.op)]
            def binary(d):
                x,y=a(d),b(d)
                if type(x) not in (float,int) or type(y) not in (float,int):
                    raise ValueError('محاسبه فقط روی عدد امکان دارد.')
                return scalar(fn(x,y))
            return binary
        raise ValueError('این دستور پشتیبانی نمی‌شود.')
    return build(tree)

def instruction(n):
    s=n.text.strip().translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩','01234567890123456789'))
    if n.type=='io':
        if m:=re.fullmatch(r'input\s+('+NAME+')',s):
            return 'read',m[1],None
        if s.startswith('print '):
            return 'write',None,expression(s[6:])
        raise ValueError('ورودی یا چاپ را مثل input x یا print x بنویسید.')
    if n.type=='process':
        if m:=re.fullmatch('('+NAME+r')\s*=\s*(.+)',s):
            return 'set',m[1],expression(m[2])
        raise ValueError('نمونهٔ پردازش  x = x + 1')
    if n.type=='decision':
        return 'if',None,expression(s)
    return n.type,None,None

class Program:
    def __init__(self,g):
        nodes={n.id:n for n in g.nodes}
        starts=[n.id for n in g.nodes if n.type=='start']
        if len(nodes)!=len(g.nodes) or len(starts)!=1 or not any(n.type=='end' for n in g.nodes):
            raise ValueError('یک شروع، حداقل یک پایان و شناسه‌های یکتا لازم است.')
        self.first=starts[0]
        self.nodes=nodes
        self.links={k:{} for k in nodes}
        self.code={}
        for e in g.edges:
            if e.source not in nodes or e.to not in nodes or e.to==self.first:
                raise ValueError('اتصال نامعتبر یا فلش ورودی به شروع.')
            label=branch(e.label) if nodes[e.source].type=='decision' else ''
            if label in self.links[e.source]:
                raise ValueError('فلش تکراری است. برای شرط یک بله و یک خیر بگذارید.')
            self.links[e.source][label]=e.to
        seen=set()
        todo=starts[:]
        while todo:
            k=todo.pop()
            if k in seen:
                continue
            seen.add(k)
            n=nodes[k]
            expected={'decision':{'بله','خیر'},'end':set()}.get(n.type,{''})
            if set(self.links[k])!=expected:
                raise ValueError(f'فلش‌های «{n.text}» را بررسی کنید. شرط دو شاخهٔ بله و خیر، پایان بدون خروج و بقیه یک خروج دارند.')
            self.code[k]=instruction(n)
            todo.extend(self.links[k].values())
        if len(seen)!=len(nodes):
            raise ValueError('یک یا چند بلوک از شروع قابل دسترسی نیستند.')

        reachable={k for k,n in nodes.items() if n.type=='end'}
        while True:
            prev=len(reachable)
            reachable.update(k for k in nodes if reachable.intersection(self.links[k].values()))
            if len(reachable)==prev:break
        if reachable!=seen:raise ValueError('مسیری بدون امکان رسیدن به پایان وجود دارد.')

    def run(self,inputs,trace=False):
        k=self.first
        values={}
        out=[]
        steps=[]
        i=0
        for step in range(1500):
            action,name,f=self.code[k]
            branch=''
            note=''
            try:
                if action=='read':
                    if i>=len(inputs):
                        raise ValueError(f'ورودی شماره {i+1} برای {name} لازم است.')
                    values[name]=scalar(inputs[i])
                    i+=1
                    note=f'{name} ← {values[name]:g}'
                elif action=='set':
                    values[name]=scalar(f(values))
                    note=f'{name} = {values[name]}'
                elif action=='write':
                    if len(out)>=32:
                        raise ValueError('حداکثر ۳۲ مقدار قابل چاپ است.')
                    out.append(scalar(f(values)))
                    note=str(out[-1])
                elif action=='if':
                    branch='بله' if f(values) else 'خیر'
                    note=branch
            except KeyError as exc:
                raise ValueError(f'متغیر {exc.args[0]} هنوز مقدار ندارد.')
            except (ArithmeticError,TypeError):
                raise ValueError(f'خطای محاسبه در «{self.nodes[k].text}». نوع مقدار یا تقسیم بر صفر را بررسی کنید.')
            if trace:
                steps.append([k,note])
            if action=='end':
                if i!=len(inputs):
                    raise ValueError(f'فقط {i} ورودی خوانده شد. مقدار اضافه را حذف کنید.')
                return dict(outputs=out,steps=steps)
            k=self.links[k][branch]
        raise ValueError('اجرا به ۱۵۰۰ گام رسید. شرط پایان حلقه را بررسی کنید.')

    def passes(self,cases):
        for c in cases:
            try:
                got=self.run(c.inputs)['outputs']
            except ValueError:
                return False
            if len(got)!=len(c.outputs):
                return False
            for a,b in zip(got,c.outputs):
                if isinstance(a,str) or isinstance(b,str):
                    if a!=b:
                        return False
                elif not math.isclose(a,b,rel_tol=1e-9,abs_tol=1e-6):
                    return False
        return True
