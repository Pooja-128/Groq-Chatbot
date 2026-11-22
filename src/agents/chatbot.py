
from src.llm import llm_client
from src.prompt.prompt import SYSTEM_PROMPT, build_user_prompt


def get_user_input():

    user_input = input("You: ").strip()

    # Handle empty input
    if not user_input:
        return None

    if user_input.lower() == "exit":
        return "exit"

    return user_input


def get_ai_response(messages):
    try:
        response = llm_client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=messages
        )
        return response.choices[0].message.content
    except Exception as e:
        print("Error Occurred:", e)
    return None

    # return response.choices[0].message.content


def update_chat_history(messages, role, content):

    messages.append({
        "role": role,
        "content": content
    })

def display_ai_response(ai_response):
    print("\n" + "=" * 50)
    print("AI:")
    print(ai_response)
    print("=" * 50 + "\n")

def chat_loop():

    def display_welcome():
        print("""==================================================
                        🐍 PYTHON MENTOR
==================================================

Welcome! I'm your Python programming assistant.
I can help you learn Python and improve your coding logic.

Commands:
 help  - Show available commands
 reset - Clear conversation history
 exit  - Close the chatbot
==================================================
""")
    

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT}
    ]

    display_welcome()


    while True:

        user_input = get_user_input()

        # Handle empty input
        if not user_input:
            continue

        # Handle exit command
        if user_input.lower() == "exit":
            print("Chatbot closed. Goodbye!")
            break

        if user_input.lower() == "help":
            print("help  - Show available commands")
            print("reset - Clear the conversation history")
            print("exit  - Close the chatbot")
            continue

        if user_input.lower() == "reset":
            messages = messages[:1]
            print("Chat history reset. Start a new conversation!")
            continue


        # Format user prompt
        formatted_user_prompt = build_user_prompt(user_input)

        # Add user message to history
        update_chat_history(messages, "user", formatted_user_prompt)

        # Get AI response
        ai_response = get_ai_response(messages)

        if ai_response is None:
            messages.pop()
            continue

        # Add AI response to history
        update_chat_history(messages, "assistant", ai_response)

        # Display AI response
        display_ai_response(ai_response)


if __name__ == "__main__":
    chat_loop()