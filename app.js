const fs = require('fs');
const path = require('path');
const readline = require('readline');

const dataFile = path.join(__dirname, 'questions.json');

function validateQuestions(raw) {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error('questions.json must contain a non-empty array');
  }

  const ids = new Set();
  raw.forEach((item, index) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new Error(`Question at index ${index} must be an object`);
    }

    if (!Number.isInteger(item.id)) {
      throw new Error(`Question id at index ${index} must be an integer`);
    }
    if (ids.has(item.id)) {
      throw new Error(`Duplicate question id ${item.id} found`);
    }
    ids.add(item.id);

    if (typeof item.question !== 'string' || item.question.trim() === '') {
      throw new Error(`Question text at id ${item.id} must be a non-empty string`);
    }

    if (!Array.isArray(item.choices) || item.choices.length !== 4) {
      throw new Error(`Question id ${item.id} must have exactly 4 choices`);
    }
    item.choices.forEach((choice, choiceIndex) => {
      if (typeof choice !== 'string' || choice.trim() === '') {
        throw new Error(
          `Choice ${choiceIndex + 1} for question id ${item.id} must be a non-empty string`
        );
      }
    });

    if (
      !Number.isInteger(item.correctIndex) ||
      item.correctIndex < 0 ||
      item.correctIndex > 3
    ) {
      throw new Error(
        `Question id ${item.id} must have correctIndex set to 0, 1, 2 or 3`
      );
    }
  });

  return raw;
}

function loadQuestions() {
  try {
    const fileContent = fs.readFileSync(dataFile, 'utf8');
    const parsed = JSON.parse(fileContent);
    return validateQuestions(parsed);
  } catch (error) {
    console.error('Failed to load quiz data:', error.message);
    process.exit(1);
  }
}

const questions = loadQuestions();
const totalQuestions = questions.length;
let correctCount = 0;
let currentIndex = 0;

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function formatQuestion(questionItem) {
  const lines = [`Question ${currentIndex + 1}/${totalQuestions}: ${questionItem.question}`];
  questionItem.choices.forEach((choice, index) => {
    lines.push(`${index + 1}) ${choice}`);
  });
  return lines.join('\n');
}

function askCurrentQuestion() {
  const currentQuestion = questions[currentIndex];
  console.log(formatQuestion(currentQuestion));
  rl.question('Enter a number 1-4: ', handleAnswer);
}

function handleAnswer(rawInput) {
  const trimmed = String(rawInput).trim();
  if (!/^[1-4]$/.test(trimmed)) {
    console.error('Invalid input. Please enter only the integers 1, 2, 3, or 4.');
    return askCurrentQuestion();
  }

  const selectedIndex = Number(trimmed) - 1;
  const currentQuestion = questions[currentIndex];

  if (selectedIndex === currentQuestion.correctIndex) {
    console.log('Correct!');
    correctCount += 1;
  } else {
    console.log(
      `Wrong. The correct answer was: ${currentQuestion.choices[currentQuestion.correctIndex]}`
    );
  }

  currentIndex += 1;
  if (currentIndex < totalQuestions) {
    askCurrentQuestion();
  } else {
    const percentage = (correctCount / totalQuestions) * 100;
    console.log('\nQuiz complete!');
    console.log(`Score: ${correctCount} / ${totalQuestions}`);
    console.log(`Percentage: ${percentage.toFixed(2)}%`);
    rl.close();
  }
}

console.log('Starting quiz. Please answer with the numbers 1 through 4.');
askCurrentQuestion();
