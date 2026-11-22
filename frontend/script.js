
// ==========================================
// 1. GET HTML ELEMENTS
// ==========================================

const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const chatMessages = document.getElementById("chat-messages");
const newChatBtn = document.getElementById("new-chat-btn");
const chatList = document.getElementById("chat-list");


// ==========================================
// 2. STORE ALL CONVERSATIONS
// ==========================================

let chats = [];

let currentChatId = null;

let chatHistory = [];


// ==========================================
// 3. SAVE CONVERSATIONS TO LOCAL STORAGE
// ==========================================

function saveChats() {

    localStorage.setItem("chats", JSON.stringify(chats));

}


// ==========================================
// 4. LOAD CONVERSATIONS FROM LOCAL STORAGE
// ==========================================

function loadChats() {

    const savedChats = localStorage.getItem("chats");

    if (savedChats) {

        try {

            chats = JSON.parse(savedChats) || [];

        } catch (error) {

            console.error("Could not load saved chats:", error);

            chats = [];

        }

    }

}


// ==========================================
// 5. CREATE A NEW CONVERSATION
// ==========================================

function createChat() {

    const newChat = {

        id: Date.now().toString(),

        title: "New Chat",

        messages: []

    };

    chats.push(newChat);

    currentChatId = newChat.id;

    chatHistory = newChat.messages;

    saveChats();

    renderChatList();

    return newChat;

}


// ==========================================
// 6. RENDER CHAT HISTORY IN SIDEBAR
// ==========================================

function renderChatList() {

    chatList.innerHTML = "";

    chats.forEach(function(chat) {

        const chatItem = document.createElement("div");

        chatItem.classList.add("chat-item");


        // Conversation title
        const chatTitle = document.createElement("span");

        chatTitle.textContent = chat.title;


        // Rename button
        const renameBtn = document.createElement("button");

        renameBtn.textContent = "✎";

        renameBtn.classList.add("rename-chat-btn");

        renameBtn.title = "Rename conversation";

        renameBtn.addEventListener("click", function(event) {

            event.stopPropagation();

            renameChat(chat.id);

        });


        // Delete button
        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "×";

        deleteBtn.classList.add("delete-chat-btn");

        deleteBtn.title = "Delete conversation";

        deleteBtn.addEventListener("click", function(event) {

            event.stopPropagation();

            deleteChat(chat.id);

        });


        // Add elements
        chatItem.appendChild(chatTitle);

        chatItem.appendChild(renameBtn);

        chatItem.appendChild(deleteBtn);


        // Open conversation
        chatItem.addEventListener("click", function() {

            loadChat(chat.id);

        });


        // Highlight active conversation
        if (chat.id === currentChatId) {

            chatItem.style.backgroundColor = "#374151";

        }

        chatList.appendChild(chatItem);

    });

}


// ==========================================
// 7. GENERATE CHAT TITLE
// ==========================================

function generateChatTitle(message) {

    const cleanedMessage = message.trim();

    if (cleanedMessage.length > 30) {

        return cleanedMessage.substring(0, 30) + "...";

    }

    return cleanedMessage;

}


// ==========================================
// 8. LOAD A PREVIOUS CONVERSATION
// ==========================================

function loadChat(chatId) {

    const selectedChat = chats.find(
        chat => chat.id === chatId
    );

    if (!selectedChat) {

        return;

    }

    currentChatId = selectedChat.id;

    chatHistory = selectedChat.messages;

    chatMessages.innerHTML = "";

    chatHistory.forEach(function(message) {

        if (message.role === "user") {

            displayUserMessage(message.content);

        }

        else if (message.role === "assistant") {

            displayAIMessage(message.content);

        }

    });

    renderChatList();

}


// ==========================================
// 9. DISPLAY USER MESSAGE
// ==========================================

function displayUserMessage(message) {

    const messageDiv = document.createElement("div");

    messageDiv.classList.add("message", "user-message");

    messageDiv.textContent = message;

    chatMessages.appendChild(messageDiv);

    scrollToBottom();

}


// ==========================================
// 10. DISPLAY AI MESSAGE WITH MARKDOWN
//     AND SYNTAX HIGHLIGHTING
// ==========================================

function displayAIMessage(message) {

    const messageDiv = document.createElement("div");

    messageDiv.classList.add("message", "ai-message");


    // Convert Markdown into HTML
    const formattedHTML = marked.parse(message);


    // Sanitize generated HTML
    messageDiv.innerHTML = DOMPurify.sanitize(formattedHTML);


    // Apply syntax highlighting to code blocks
    messageDiv.querySelectorAll("pre code").forEach(function(codeBlock) {

        hljs.highlightElement(codeBlock);

    });


    chatMessages.appendChild(messageDiv);

    scrollToBottom();

}


// ==========================================
// 11. SHOW THINKING INDICATOR
// ==========================================

function showThinkingIndicator() {

    const thinkingDiv = document.createElement("div");

    thinkingDiv.id = "thinking-indicator";

    thinkingDiv.classList.add("message", "ai-message");

    thinkingDiv.textContent = "Python Mentor is thinking...";

    chatMessages.appendChild(thinkingDiv);

    scrollToBottom();

}


// ==========================================
// 12. REMOVE THINKING INDICATOR
// ==========================================

function removeThinkingIndicator() {

    const thinkingDiv = document.getElementById("thinking-indicator");

    if (thinkingDiv) {

        thinkingDiv.remove();

    }

}


// ==========================================
// 13. SCROLL TO LATEST MESSAGE
// ==========================================

function scrollToBottom() {

    chatMessages.scrollTop = chatMessages.scrollHeight;

}


// ==========================================
// 14. RENAME A CONVERSATION
// ==========================================

function renameChat(chatId) {

    const selectedChat = chats.find(
        chat => chat.id === chatId
    );

    if (!selectedChat) {

        return;

    }

    const newTitle = prompt(
        "Enter a new conversation name:",
        selectedChat.title
    );

    if (newTitle === null || newTitle.trim() === "") {

        return;

    }

    selectedChat.title = newTitle.trim();

    saveChats();

    renderChatList();

}


// ==========================================
// 15. DELETE A CONVERSATION
// ==========================================

function deleteChat(chatId) {

    chats = chats.filter(function(chat) {

        return chat.id !== chatId;

    });


    if (currentChatId === chatId) {

        currentChatId = null;

        chatHistory = [];

        chatMessages.innerHTML = "";

        if (chats.length > 0) {

            const lastChat = chats[chats.length - 1];

            loadChat(lastChat.id);

        } else {

            createChat();

            displayAIMessage(
                "Hello! Welcome to Python Mentor. How can I help you learn Python today?"
            );

        }

    }

    saveChats();

    renderChatList();

}


// ==========================================
// 16. SEND MESSAGE TO FASTAPI
// ==========================================

async function sendMessage() {

    const message = userInput.value.trim();

    if (message === "") {

        return;

    }

    if (!currentChatId) {

        createChat();

    }

    displayUserMessage(message);

    userInput.value = "";

    sendBtn.disabled = true;

    showThinkingIndicator();

    try {

        const response = await fetch("http://127.0.0.1:8000/chat", {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify({

                message: message,

                history: chatHistory

            })

        });

        if (!response.ok) {

            throw new Error("Failed to get response from server.");

        }

        const data = await response.json();

        removeThinkingIndicator();

        displayAIMessage(data.response);


        // Generate title from first user message
        if (chatHistory.length === 0) {

            const currentChat = chats.find(
                chat => chat.id === currentChatId
            );

            if (currentChat) {

                currentChat.title = generateChatTitle(message);

            }

            renderChatList();

        }


        // Store user message
        chatHistory.push({

            role: "user",

            content: message

        });


        // Store AI response
        chatHistory.push({

            role: "assistant",

            content: data.response

        });


        // Save conversation
        saveChats();

    } catch (error) {

        console.error("Error:", error);

        removeThinkingIndicator();

        displayAIMessage(
            "Sorry, something went wrong. Please check whether the backend is running."
        );

    } finally {

        sendBtn.disabled = false;

        userInput.focus();

    }

}


// ==========================================
// 17. START A NEW CHAT
// ==========================================

function startNewChat() {

    createChat();

    chatMessages.innerHTML = "";

    displayAIMessage(
        "Hello! Welcome to Python Mentor. How can I help you learn Python today?"
    );

}


// ==========================================
// 18. INITIALIZE APPLICATION
// ==========================================

loadChats();

if (chats.length === 0) {

    createChat();

} else {

    const lastChat = chats[chats.length - 1];

    currentChatId = lastChat.id;

    chatHistory = lastChat.messages;

    loadChat(currentChatId);

}


// ==========================================
// 19. EVENT LISTENERS
// ==========================================

sendBtn.addEventListener("click", sendMessage);

userInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {

        sendMessage();

    }

});

newChatBtn.addEventListener("click", startNewChat);
