const fs = require('fs');
const path = require('path');
const readline = require('readline');

const dataPath = path.join(__dirname, 'questions.json');
let questions;
try {
  questions = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
} catch (err) {
  console.error('Failed to load questions.json:', err.message);
  process.exit(1);
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
let idx = 0;
let score = 0;

function askQuestion(i) {
  const q = questions[i];
  console.log(`\nQuestion ${i + 1}/${questions.length}: ${q.question}`);
  q.choices.forEach((c, j) => console.log(`${j + 1}) ${c}`));
  rl.question('Your answer (1-4): ', (ans) => {
    const n = parseInt(ans, 10);
    if (Number.isNaN(n) || n < 1 || n > q.choices.length) {
      console.log('Please enter a number between 1 and', q.choices.length);
      return askQuestion(i);
    }
    if (n - 1 === q.answer) {
      console.log('Correct!');
      score++;
    } else {
      console.log('Wrong. Correct answer:', q.choices[q.answer]);
    }
    if (i + 1 < questions.length) {
      askQuestion(i + 1);
    } else {
      console.log('\nQuiz complete!');
      console.log(`Score: ${score} / ${questions.length}`);
      rl.close();
    }
  });
}

console.log('Welcome to the Gemini Quiz CLI — answer by number.');
askQuestion(0);
