"""
Agents:
    1-Topic Analyzer
    2- Question Generator
    3- Question Validator
    4- HTML Generator using Questions
    5- HTML Tester
"""
from openai import OpenAI, PermissionDeniedError
from openai.types.chat import (
    ChatCompletionSystemMessageParam,
    ChatCompletionUserMessageParam
)
from dotenv import load_dotenv
from system_prompts import *

import os
import re
import json

def extract_json(text: str) -> dict:
    cleaned = re.sub(
        r"```(?:json)?\s*|\s*```",
        "",
        text).strip()
    match = re.search(
        r"\{.*\}",
        cleaned,
        re.DOTALL
    )

    if not match:
        raise json.JSONDecodeError(
            "No JSON object found",
            text,
            0
        )
    return json.loads(match.group(0))

def response(
    model: str,
    base_url: str,
    api_key: str,
    system_prompt: str,
    user_prompt: str = "",
):
    try:
        client = OpenAI(
            api_key=api_key,
            base_url=base_url,
        )

        result = client.chat.completions.create(
            model=model,
            messages=[
                ChatCompletionSystemMessageParam(role="system", content=system_prompt),
                ChatCompletionUserMessageParam(role="user", content=user_prompt),
            ]
        )
        return result.choices[0].message.content

    except PermissionDeniedError as e:
        print(e.response.text)
        return None


def generate_flowchart_html(query: str) -> str:

    load_dotenv()

    api_key= os.getenv("API_KEY")
    base_url = os.getenv("BASE_URL")
    query_analyzer_model = os.getenv("QUERY_ANALYZER_MODEL")

    # Analyze query
    max_attempts = 3

    for attempt in range(max_attempts):

        resp = response(
            model=query_analyzer_model,
            base_url=base_url,
            api_key=api_key,
            system_prompt=TOPIK_ANALYZER_PROMPTS,
            user_prompt=query
        )

        if not resp:
            continue

        try:
            data = extract_json(resp)

            if data.get("is_valid") is True:
                print("Query is valid!")

                break

            print("Query is invalid!")

        except json.JSONDecodeError:
            print("Invalid JSON response!")

    else:
        raise ValueError("Query analysis failed after 3 attempts.")

generate_flowchart_html("1 سوال فلوچارت بساز. سطحش ساده باشه و مبحث حلقه ها رو در بر بگیره")
