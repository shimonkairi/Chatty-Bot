import { GoogleGenAI } from "https://esm.run/@google/genai";

const homeScreen = document.getElementById('home-screen');
const startBtn = document.getElementById('start-btn');
const apiKey = (typeof process !== 'undefined' && process.env?.VITE_GEMINI_API_KEY) || "";
const ai = new GoogleGenAI({ apiKey: apiKey });
const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const menuFree = document.getElementById('menu-free');
const menuMission = document.getElementById('menu-mission');
const menuScore = document.getElementById('menu-score');
const contentFree = document.getElementById('content-free');
const contentMission = document.getElementById('content-mission');
const contentScore = document.getElementById('content-score');
const missionCards = document.querySelectorAll('.mission-card');

const clearScreen = document.getElementById('clear-screen');
const clearScoreNum = document.getElementById('clear-score-num');
const clearComment = document.getElementById('clear-comment');
const clearCloseBtn = document.getElementById('clear-close-btn');
const clearSituationTitle = document.getElementById('clear-situation-title');

let currentMode = 'free';

// 翻訳用設定
let translateLeft = 3;
const translateBtn = document.getElementById('translate-btn');
const translateCount = document.getElementById('translate-count');

// スタートボタンの処理
if (startBtn) {
    startBtn.addEventListener('click', () => {
        homeScreen.classList.add('-translate-y-full', 'opacity-0');
        setTimeout(() => {
            homeScreen.style.display = 'none';
        }, 500);
    });
}

function switchMenu(activeButton, activeContent) {
    [menuFree, menuMission, menuScore].forEach(btn => {
        btn.classList.remove('bg-blue-600', 'text-white');
        btn.classList.add('bg-slate-900', 'text-slate-300', 'border-slate-800');
    });
    
    activeButton.classList.remove('bg-slate-900', 'text-slate-300', 'border-slate-800');
    activeButton.classList.add('bg-blue-600', 'text-white');

    [contentFree, contentMission, contentScore].forEach(content => {
        content.classList.add('hidden');
    });

    activeContent.classList.remove('hidden');
}

//フリートークボタンが押されたとき
menuFree.addEventListener('click', () => {
    currentMode = 'free';
    switchMenu(menuFree, contentFree);
    
    //フリートーク時は翻訳ボタンを隠す
    if (translateBtn) {
        translateBtn.classList.add('hidden');
        translateBtn.classList.remove('flex');
    }
   
    chatBox.innerHTML = ''; 

    if (document.getElementById('chat-header')) {
        const chatHeader = document.getElementById('chat-header');
        const chatModeIcon = document.getElementById('chat-mode-icon');
        const chatModeTitle = document.getElementById('chat-mode-title');
        const chatModeDesc = document.getElementById('chat-mode-desc');

        chatHeader.className = "bg-slate-800 border-b border-slate-700 px-6 py-3 flex items-center gap-3 shrink-0";
        chatModeIcon.innerText = "💬";
        chatModeTitle.innerText = "FREE TALK";
        chatModeDesc.innerText = "自由にネイティブ先生と英語でチャットしてみよう！";
    }
    
    appendMessage("Hi! I'm your English teacher. Let's talk about anything you like!", false);
    console.log("フリートークを初期化して表示しました！");
});

menuMission.addEventListener('click', () => {
    switchMenu(menuMission, contentMission);
    console.log("ミッション画面を表示しました！");
});

menuScore.addEventListener('click', () => {
    switchMenu(menuScore, contentScore);
    console.log("スコアを表示しました！");
});

//ミッションカードが押されたとき
missionCards.forEach(card => {
    card.addEventListener('click', () => {
        const situation = card.getAttribute('data-situation');

        switchMenu(menuMission, contentFree);
        chatBox.innerHTML = '';
        clearScreen.classList.add('hidden');

        let firstMessage = "";
        let headerClass = "border-b px-6 py-3 flex items-center gap-3 shrink-0 ";
        let icon = "💬";
        let titleText = "";
        let descText = "";

        if (situation == 'cafe') {
            firstMessage = "Welcome to our cafe! What would you like to order?";
            headerClass += "bg-amber-950/40 border-amber-800 text-amber-200";
            icon = "☕";
            titleText = "CAFE MISSION";
            descText = "注文を完了して、お会計を済ませよう！";
        } else if (situation == 'immigration') {
            firstMessage = "Next, Please! Passport, please. What is the purpose of your visit?";
            headerClass += "bg-emerald-950/40 border-emerald-800 text-emerald-200";
            icon = "🛂";
            titleText = "IMMIGRATION MISSION";
            descText = "滞在目的などをしっかり答えて、スタンプをもらおう！";
        } else if (situation == 'direction') {
            firstMessage = "Excuse me... I'm sorry to bother you, but I'm completely lost. Could you tell me how to get to the station?";
            headerClass += "bg-indigo-950/40 border-indigo-800 text-indigo-200";
            icon = "🗺️";
            titleText = "DIRECTION MISSION";
            descText = "道に迷った観光客を、駅まで案内してあげよう！";
        } else if (situation == 'lunch') {
            firstMessage = "Hi there! Are you ordering for dine-in or takeout? What would you like for lunch today?";
            headerClass += "bg-orange-950/40 border-orange-800 text-orange-200";
            icon = "🍔";
            titleText = "LUNCH MISSION";
            descText = "ランチのセットメニューや持ち帰りの希望を伝えよう！";
        } else if (situation == 'shopping') {
            firstMessage = "Hello! Welcome to our boutique. Oh, that jacket looks absolutely gorgeous on you! We have a special discount today. Are you looking for a specific size?";
            headerClass += "bg-rose-950/40 border-rose-800 text-rose-200";
            icon = "🛍️";
            titleText = "SHOPPING MISSION";
            descText = "店員の猛プッシュをうまくあしらうか、買い物をしよう！";
        } else if (situation == 'hospital') {
            firstMessage = "Hello, please have a seat. What seems to be the problem today? Where does it hurt, and when did the symptoms start?";
            headerClass += "bg-cyan-950/40 border-cyan-800 text-cyan-200";
            icon = "🏥";
            titleText = "HOSPITAL MISSION";
            descText = "お医者さんに自分の症状を詳しく伝えて、診察を受けよう！";
        }

        const chatHeader = document.getElementById('chat-header');
        if (chatHeader) {
            chatHeader.className = headerClass;
            document.getElementById('chat-mode-icon').innerText = icon;
            document.getElementById('chat-mode-title').innerText = titleText;
            document.getElementById('chat-mode-desc').innerText = descText;
        }

        currentMode = situation; 
        appendMessage(firstMessage, false);

        //ミッション開始時に翻訳ボタンをリセットして表示
        if (translateBtn) {
            translateLeft = 3;
            translateCount.innerText = `(残り ${translateLeft}回)`;
            translateBtn.disabled = false;
            translateBtn.classList.remove('hidden', 'bg-slate-700', 'cursor-not-allowed');
            translateBtn.classList.add('flex', 'bg-amber-600', 'hover:bg-amber-500');
            translateBtn.querySelector('span:first-child').innerText = "💡 翻訳する";
        }
    });
});

function appendMessage(text, isUser, correction = null) {
    const messageRow = document.createElement('div');
    messageRow.className = isUser ? "flex gap-3 items-start justify-end w-full" : "flex gap-3 items-start w-full";

    let contentHtml = '';
    if (isUser) {
        contentHtml = `
            <div class="bg-blue-600 text-white p-3.5 rounded-2xl rounded-tr-none shadow-sm max-w-[80%] leading-relaxed break-words">
                ${text}
            </div>
        `;
    } else {
        let correctionHtml = '';
        if (correction) {
            correctionHtml = `
                <div class="mt-2.5 pt-2.5 border-t border-slate-700 text-xs text-amber-400">
                    💡 <span class="font-bold">より自然な表現:</span> ${correction}
                </div>
            `;
        }
        contentHtml = `
            <div class="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm shadow shrink-0">🤖</div>
            <div class="bg-slate-800 border border-slate-700 p-3.5 rounded-2xl rounded-tl-none shadow-sm max-w-[80%] text-slate-200 leading-relaxed break-words">
                <div>${text}</div>
                ${correctionHtml}
            </div>
        `;
    }

    messageRow.innerHTML = contentHtml;
    chatBox.appendChild(messageRow);
    chatBox.scrollTop = chatBox.scrollHeight;
}

async function handleSend() {
    const text = userInput.value.trim();
    if (!text) return;

    appendMessage(text, true);
    userInput.value = '';

    let chatHistory = "";
    const messages = chatBox.querySelectorAll('.bg-blue-600, .bg-slate-800 > div:first-child');
    messages.forEach(msg => {
        if (msg.classList.contains('bg-blue-600')) {
            chatHistory += `User: ${msg.innerText}\n`;
        } else {
            chatHistory += `AI: ${msg.innerText}\n`;
        }
    });

    let roleInstruction = "You are a friendly and encouraging native English teacher.";

    if (currentMode === 'cafe') {
        roleInstruction = "You are a cafe staff member at a coffee shop. Speak and act like a real barista. Once the user specifies their order (item, size) and payment feels complete, say 'Thank you, here is your coffee!' or something similar, and naturally wrap up the conversation to finish the interaction.";
    } else if (currentMode === 'immigration') {
        roleInstruction = "You are a strict but polite immigration officer at an airport. Once the user provides reasonable answers about their purpose, duration, and stay location, say 'Enjoy your stay' or 'Welcome to our country' and naturally wrap up the conversation to finish the interaction.";
    } else if (currentMode === 'direction') {
        roleInstruction = "You are a lost foreign tourist who needs help finding the train station. Once the user gives you directions or tries to guide you, say 'Thank you so much! You saved my day!' or something similar, and naturally wrap up the conversation to finish the interaction.";
    } else if (currentMode === 'lunch') {
        roleInstruction = "You are a busy fast-food restaurant staff member taking a lunch order. Once the choice, side, drink, or dining preference is settled, state the final price and naturally wrap up the conversation to finish the interaction.";
    } else if (currentMode === 'shopping') {
        roleInstruction = "You are a slightly pushy and enthusiastic clothing store salesperson trying to sell items. If the user successfully turns you down, walks away, or decides to buy it, say a fitting response and naturally wrap up the conversation to finish the interaction.";
    } else if (currentMode === 'hospital') {
        roleInstruction = "You are a professional doctor interviewing a patient about their symptoms. After hearing their explanation, give your quick medical advice/prescription and naturally wrap up the conversation to finish the interaction.";
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `
            ${roleInstruction}
            The user is practicing English in this specific roleplay situation. 
            
            CRITICAL: Below is the conversation history so far. You MUST read this history and continue the conversation naturally from the last message without breaking your character/role. Do NOT say you are an English teacher or helping them practice. Stay in character!

            --- CONVERSATION HISTORY ---
            ${chatHistory}
            ----------------------------

            🚨 MISSION TERMINATION RULES (Only apply if currentMode is NOT 'free'):
            Evaluate if the conversation has reached a natural conclusion or a realistic wrap-up based on your role instruction, OR if the user is clearly trying to end the conversation (e.g., saying 'Goodbye', 'That is all', 'Thank you, bye').
            If the mission is still ongoing, set [Status] to CONTINUE.
            If the mission has naturally finished and the interaction is complete, set [Status] to CLEAR and grade the user's English so far from 0 to 100 points, providing a short helpful feedback comment in Japanese.

            CRITICAL FORMAT RULE:
            You MUST separate your output using exactly this format:
            [Reply] (Your conversational response here)
            [Correction] (A better version of the user's sentence, or write "Perfect!" if it's already natural)
            [Status] (CONTINUE or CLEAR)
            [Score] (If CLEAR, put a number from 0 to 100. If CONTINUE, put 0)
            [Comment] (If CLEAR, write a short supportive advice in Japanese. If CONTINUE, leave it blank)

            User's new message: ${text}
            `,
        });

        let aiResult = response.text.trim();
        console.log(aiResult);

        let replyText = "Sorry, I couldn't process that.";
        let correctionText = null;
        let statusText = "CONTINUE";
        let scoreNum = 0;
        let commentText = "";

        const lines = aiResult.split('\n');
        let currentSection = '';

        lines.forEach(line => {
            if (line.startsWith('[Reply]')) {
                currentSection = 'reply';
                replyText = line.replace('[Reply]', '').trim();
            } else if (line.startsWith('[Correction]')) {
                currentSection = 'correction';
                const corr = line.replace('[Correction]', '').trim();
                if (corr !== "Perfect!" && corr !== "Perfect") correctionText = corr;
            } else if (line.startsWith('[Status]')) {
                currentSection = 'status';
                statusText = line.replace('[Status]', '').trim();
            } else if (line.startsWith('[Score]')) {
                currentSection = 'score';
                scoreNum = parseInt(line.replace('[Score]', '').trim()) || 0;
            } else if (line.startsWith('[Comment]')) {
                currentSection = 'comment';
                commentText = line.replace('[Comment]', '').trim();
            } else {
                if (currentSection === 'reply') {
                    replyText = replyText ? replyText + '\n' + line : line;
                } else if (currentSection === 'correction') {
                    if (correctionText !== "Perfect!" && correctionText !== "Perfect") {
                        correctionText = correctionText ? correctionText + '\n' + line : line;
                    }
                } else if (currentSection === 'comment') {
                    commentText = commentText ? commentText + '\n' + line : line;
                }
            }
        });

        appendMessage(replyText, false, correctionText);

        if (statusText === "CLEAR" && currentMode !== 'free') {
            setTimeout(() => {
                clearSituationTitle.innerText = `${currentMode.toUpperCase()} MISSION`;
                clearScoreNum.innerText = scoreNum;
                clearComment.innerText = commentText || "素晴らしい会話でした！";
                clearScreen.classList.remove('hidden');
            }, 1500);
        }

    } catch (error) {
        console.error(error);
        appendMessage("英語で入力して下さい", false);
    }
}

clearCloseBtn.addEventListener('click', () => {
    clearScreen.classList.add('hidden');
    switchMenu(menuMission, contentMission);
    currentMode = 'free';
});

sendBtn.addEventListener('click', handleSend);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSend();
});

// 🔮 翻訳ボタンのクリック処理
translateBtn.addEventListener('click', async () => {
    if (translateLeft <= 0 || currentMode === 'free') return;

    const inputText = userInput.value.trim();
    let promptTarget = "";
    let isTranslatingAI = false;

    if (!inputText) {
        const aiMessages = chatBox.querySelectorAll('.bg-slate-800 > div:first-child');
        if (aiMessages.length === 0) return;
        
        promptTarget = aiMessages[aiMessages.length - 1].innerText;
        isTranslatingAI = true;
    } else {
        promptTarget = inputText;
        isTranslatingAI = false;
    }

    const originalContent = translateBtn.innerHTML;
    translateBtn.innerHTML = `<span>⏳ ⏳</span>`;
    translateBtn.disabled = true;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `
            You are a helpful translation assistant.
            Target text: "${promptTarget}"
            Instruction:
            If the target text is in English, translate it naturally into Japanese.
            If the target text is in Japanese or incomplete English, translate it into a natural, simple English sentence that fits a conversation in a ${currentMode} situation.
            Return ONLY the translated result text.
            `
        });

        const translatedText = response.text.trim();
        const hintRow = document.createElement('div');
        hintRow.className = "flex justify-center my-2 w-full";
        
        if (isTranslatingAI) {
            hintRow.innerHTML = `
                <div class="bg-amber-950/80 border border-amber-800 text-amber-200 text-xs px-4 py-2 rounded-xl shadow-sm max-w-[90%]">
                    🔮 <span class="font-bold">AIの発言の和訳:</span><br>${translatedText}
                </div>
            `;
        } else {
            hintRow.innerHTML = `
                <div class="bg-amber-950/80 border border-amber-800 text-amber-200 text-xs px-4 py-2 rounded-xl shadow-sm max-w-[90%]">
                    🔮 <span class="font-bold">おすすめの英語表現:</span><br><span class="select-all font-mono text-white">${translatedText}</span>
                </div>
            `;
            userInput.value = translatedText;
        }

        chatBox.appendChild(hintRow);
        chatBox.scrollTop = chatBox.scrollHeight;

        translateLeft--;
        translateCount.innerText = `(残り ${translateLeft}回)`;

        if (translateLeft <= 0) {
            translateBtn.innerHTML = `<span>🔒 使用不可</span><span class="text-[10px]">(残り 0回)</span>`;
            translateBtn.className = "bg-slate-700 text-slate-500 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex flex-col items-center justify-center min-w-[90px] h-[46px] cursor-not-allowed shrink-0";
        } else {
            translateBtn.innerHTML = originalContent;
            translateBtn.disabled = false;
            translateCount.innerText = `(残り ${translateLeft}回)`;
        }

    } catch (error) {
        console.error(error);
        translateBtn.innerHTML = originalContent;
        translateBtn.disabled = false;
        alert("翻訳に失敗しました。もう一度試してください。");
    }
});
