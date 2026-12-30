const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'sample-students.txt');

// 1. Buffer demonstration
const buf = Buffer.from('Ananya Reddy, CSE, 91.5\nRohan Sharma, ECE, 78.0\n', 'utf8');
console.log('Buffer byte length:', buf.length);
console.log('Buffer hex preview:', buf.subarray(0, 12).toString('hex'));

// 2. File system write
fs.writeFileSync(filePath, buf);
console.log('Written file:', filePath);

// 3. Stream read
const stream = fs.createReadStream(filePath, { encoding: 'utf8' });
stream.on('data', chunk => console.log('Stream chunk:\n' + chunk.trim()));
stream.on('end', () => console.log('Stream finished cleanly.'));
