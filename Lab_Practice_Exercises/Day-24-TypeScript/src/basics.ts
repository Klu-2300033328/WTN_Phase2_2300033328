// Exercise 2: Variables, data types, arrays, functions, loops, conditions

const courseName: string = 'Wipro TalentNext FullStack';
const batchYear: number = 2026;
const isActive: boolean = true;
const marksList: number[] = [91.5, 78.0, 86.5, 64.0, 35.0];

function calculateAverage(scores: number[]): number {
  let total = 0;
  for (const s of scores) {
    total += s;
  }
  return scores.length ? Number((total / scores.length).toFixed(2)) : 0;
}

function classifyResult(marks: number): string {
  if (marks >= 85) return 'Distinction';
  if (marks >= 60) return 'First Class';
  if (marks >= 40) return 'Pass';
  return 'Fail';
}

console.log(`Course: ${courseName} (${batchYear}) | Active: ${isActive}`);
console.log('Average marks:', calculateAverage(marksList));
for (let i = 0; i < marksList.length; i++) {
  console.log(`Student ${i + 1}: ${marksList[i]} -> ${classifyResult(marksList[i])}`);
}
