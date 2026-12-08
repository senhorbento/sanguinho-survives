const minimumNode = [22, 12, 0];
const actualNode = process.versions.node.split('.').map(Number);
const meetsMinimum = actualNode[0] > minimumNode[0]
  || (actualNode[0] === minimumNode[0] && (actualNode[1] > minimumNode[1]
    || (actualNode[1] === minimumNode[1] && actualNode[2] >= minimumNode[2])));

if (!meetsMinimum) {
  throw new Error(`Node.js ${minimumNode.join('.')} or newer is required; found ${process.versions.node}`);
}

console.log(`Node.js ${process.versions.node} meets the minimum ${minimumNode.join('.')}.`);
