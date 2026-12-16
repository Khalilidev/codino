# سرویس تولید سؤال Codino (FastAPI)

این سرویس، درخواست پنل مدیریت Codino را می‌گیرد و با خط تولید پنج‌مرحله‌ای
(`ai/html_generator.py`) یک یا چند سؤال HTML کامل و تعاملی می‌سازد.

## اجرا

ویندوز:

```bat
run.bat
```

یا دستی:

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
copy .env.example .env
.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

سپس در پنل مدیریت Codino، بخش «اتصال به سرویس FastAPI» باید نشانی
`http://127.0.0.1:8000/v1/questions` را نشان دهد و وضعیت «سرویس متصل است»
سبز شود.

## تنظیمات `.env`

| کلید | توضیح |
| --- | --- |
| `API_KEY` | کلید مدل (فقط روی سرور می‌ماند) |
| `BASE_URL` | آدرس سازگار با OpenAI |
| `QUERY_ANALYZER_MODEL` / `QUESTION_GENERATOR_MODEL` / `QUESTION_VALIDATOR_MODEL` / `HTML_GENERATOR_MODEL` | مدل هر مرحله |
| `CODINO_QUESTION_TOKEN` | اختیاری؛ اگر پر شود، پنل باید همان توکن را بفرستد |
| `CODINO_CORS_ORIGINS` | پیش‌فرض `*` (اجازه‌ی `file://` و پنل آفلاین) |
| `CODINO_MAX_QUESTIONS` | حداکثر تعداد سؤال در هر درخواست (پیش‌فرض ۵) |

## API

```http
POST /v1/questions
Content-Type: application/json

{ "prompt": "…", "count": 2, "difficulty": "medium", "topic": "آرایه" }
```

```json
{
  "questions": [
    {
      "id": "…",
      "title": "…",
      "html": "<!DOCTYPE html>…",
      "difficulty": "medium",
      "topics": ["آرایه"],
      "points": 20,
      "filename": "20261216_…_medium_01_ab12cd.html"
    }
  ],
  "count": 1,
  "source": "codino-ai"
}
```

- `GET /health` ← وضعیت سرویس و آماده‌بودن تنظیمات
- `GET /docs` ← مستندات تعاملی
- `GET /v1/questions/files/<name>` ← دریافت فایل HTML ذخیره‌شده

## نکته‌ها

- سؤال‌های تولیدشده ابتدا در پنل به‌صورت پیش‌نویس ذخیره می‌شوند و فقط بعد از
  تأیید مدیر در بانک تمرین‌های دانشجو دیده می‌شوند.
- HTML خروجی یک سند کامل است؛ پنل و صفحه‌ی دانشجو آن را داخل `iframe` اجرا
  می‌کنند تا اسکریپت‌ها و فلوچارت تعاملی کار کنند.
- فونت‌های خارجی از قالب حذف شده‌اند تا نمایش آفلاین هم درست باشد.
- خروجی‌ها در `data/html_files/` ذخیره می‌شوند.
