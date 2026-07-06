const passwordInput = document.getElementById("password");
const copyBtn = document.getElementById("copyBtn");
const generateBtn = document.getElementById("generateBtn");

const lengthSlider = document.getElementById("length");
const lengthValue = document.getElementById("lengthValue");

const uppercase = document.getElementById("uppercase");
const lowercase = document.getElementById("lowercase");
const numbers = document.getElementById("numbers");
const symbols = document.getElementById("symbols");

const strengthFill = document.getElementById("strengthFill");
const strengthText = document.getElementById("strengthText");

const entropyText = document.getElementById("entropy");
const crackTimeText = document.getElementById("crackTime");


const upperChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const lowerChars = "abcdefghijklmnopqrstuvwxyz";
const numberChars = "0123456789";
const symbolChars = "!@#$%&*()_-+=<>?/{}[]";

lengthSlider.addEventListener("input", () => {

    lengthValue.textContent = lengthSlider.value;

});

function randomInt(max){

    const array = new Uint32Array(1);

    crypto.getRandomValues(array);

    return array[0] % max;

}

function shuffle(array){

    for(let i = array.length - 1; i > 0; i--){

        const j = randomInt(i + 1);

        [array[i], array[j]] = [array[j], array[i]];

    }

    return array;

}

function generatePassword(){

    let chars = "";

    let password = [];

    const length = Number(lengthSlider.value);

    const selected = [];

    if(uppercase.checked){

        chars += upperChars;

        selected.push(upperChars);

    }

    if(lowercase.checked){

        chars += lowerChars;

        selected.push(lowerChars);

    }

    if(numbers.checked){

        chars += numberChars;

        selected.push(numberChars);

    }

    if(symbols.checked){

        chars += symbolChars;

        selected.push(symbolChars);

    }

    if(selected.length === 0){

        alert("Selecione pelo menos uma opção.");

        return;

    }

    // garante pelo menos um caractere de cada grupo

    selected.forEach(group => {

        password.push(group[randomInt(group.length)]);

    });

    // completa a senha

    while(password.length < length){

        password.push(chars[randomInt(chars.length)]);

    }

    // embaralha

    password = shuffle(password);

    passwordInput.value = password.join("");

    // Atualiza os dados da interface
    updateStrength(passwordInput.value);

}

generateBtn.addEventListener("click", generatePassword);

copyBtn.addEventListener("click", async () => {

    if(passwordInput.value === "") return;

    try{

        await navigator.clipboard.writeText(passwordInput.value);

        const icon = copyBtn.querySelector("i");

        icon.classList.remove("fa-copy");
        icon.classList.add("fa-check");

        setTimeout(() => {

            icon.classList.remove("fa-check");
            icon.classList.add("fa-copy");

        },1500);

    }

    catch{

        alert("Não foi possível copiar a senha.");

    }

});

[
    uppercase,
    lowercase,
    numbers,
    symbols
].forEach(option=>{

    option.addEventListener("change",()=>{

        if(passwordInput.value !== ""){

            generatePassword();

        }

    });

});

lengthSlider.addEventListener("input",()=>{

    lengthValue.textContent = lengthSlider.value;

    if(passwordInput.value !== ""){

        generatePassword();

    }

});

generatePassword();

function calculateEntropy(password){

    let pool = 0;

    if(/[A-Z]/.test(password)) pool += 26;
    if(/[a-z]/.test(password)) pool += 26;
    if(/[0-9]/.test(password)) pool += 10;
    if(/[!@#$%&*()_\-+=<>?/{}\[\]]/.test(password)) pool += 20;

    if(pool === 0) return 0;

    return Math.log2(Math.pow(pool, password.length));

}

function estimateCrackTime(entropy){

    // Aproximação:
    // 1 trilhão de tentativas por segundo

    const guesses = Math.pow(2, entropy);

    const seconds = guesses / 1e12;

    if(seconds < 1)
        return "Instantaneamente";

    if(seconds < 60)
        return `${Math.floor(seconds)} segundos`;

    if(seconds < 3600)
        return `${Math.floor(seconds/60)} minutos`;

    if(seconds < 86400)
        return `${Math.floor(seconds/3600)} horas`;

    if(seconds < 31536000)
        return `${Math.floor(seconds/86400)} dias`;

    if(seconds < 3153600000)
        return `${Math.floor(seconds/31536000)} anos`;

    if(seconds < 31536000000)
        return `${Math.floor(seconds/3153600000)} décadas`;

    if(seconds < 315360000000)
        return `${Math.floor(seconds/31536000000)} séculos`;

    if(seconds < 3153600000000)
        return `${Math.floor(seconds/315360000000)} milênios`;

    return "Bilhões de anos";

}

function updateStrength(password){

    const entropy = calculateEntropy(password);

    entropyText.textContent =
        entropy.toFixed(1) + " bits";

    crackTimeText.textContent =
        estimateCrackTime(entropy);

    let percent = Math.min(entropy,100);

    strengthFill.style.width =
        percent + "%";

    // Muito Fraca

    if(entropy < 35){

        strengthFill.style.background =
        "#ef4444";

        strengthText.textContent =
        "Muito Fraca";

    }

    // Fraca

    else if(entropy < 55){

        strengthFill.style.background =
        "#f97316";

        strengthText.textContent =
        "Fraca";

    }

    // Média

    else if(entropy < 75){

        strengthFill.style.background =
        "#eab308";

        strengthText.textContent =
        "Média";

    }

    // Forte

    else if(entropy < 95){

        strengthFill.style.background =
        "#22c55e";

        strengthText.textContent =
        "Forte";

    }

    // Extremamente Forte

    else{

        strengthFill.style.background =
        "#06b6d4";

        strengthText.textContent =
        "Extremamente Forte";

    }

}