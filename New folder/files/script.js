/* ---------- Data structures ---------- */

// Array: the two input bits. Index 0 = A, index 1 = B.
let inputValues = [0, 0];

// Object: the most recent calculation (null until Calculate is pressed).
let lastResult = null;

// Stack (array used with push/pop): every calculation, newest on top.
let history = [];

// Array of objects: the truth table, built once from the half adder rule.
function halfAdd(a, b) {
  return { Sum: a ^ b, Carry: a & b };
}
const truthTable = [];
for (let a = 0; a <= 1; a++) {
  for (let b = 0; b <= 1; b++) {
    truthTable.push({ A: a, B: b, ...halfAdd(a, b) });
  }
}

/* ---------- Helpers ---------- */
const $ = (id) => document.getElementById(id);

function setWire(id, on, cls) {
  $(id).classList.remove("on", "sum-on", "carry-on");
  if (on) $(id).classList.add(cls);
}

function renderTruthTable() {
  const current = inputValues[0] * 2 + inputValues[1];   // array index of the matching row
  $("truthBody").innerHTML = truthTable.map((row, i) =>
    `<tr class="${i === current ? "current" : ""}">
       <td>${row.A}</td><td>${row.B}</td><td>${row.Sum}</td><td>${row.Carry}</td></tr>`
  ).join("");
}

function renderInputs() {
  [["A", 0], ["B", 1]].forEach(([name, i]) => {
    const v = inputValues[i];
    $("btn" + name).setAttribute("aria-pressed", v === 1);
    $("bit" + name).textContent = v;
    $("text" + name).textContent = v === 1 ? "HIGH" : "LOW";
  });
  setWire("wA1", inputValues[0], "on"); setWire("wA2", inputValues[0], "on");
  setWire("wB1", inputValues[1], "on"); setWire("wB2", inputValues[1], "on");
  renderTruthTable();
}

function renderOutputs() {
  const r = lastResult;
  $("sumOut").textContent = r ? r.Sum : "-";
  $("carryOut").textContent = r ? r.Carry : "-";
  setWire("wS", r && r.Sum, "sum-on");
  setWire("wC", r && r.Carry, "carry-on");
  $("xorGate").classList.toggle("sum-on", !!(r && r.Sum));
  $("andGate").classList.toggle("carry-on", !!(r && r.Carry));
}

function renderHistory() {
  $("stackInfo").textContent = "Stack size: " + history.length;
  $("undoBtn").disabled = history.length === 0;
  if (history.length === 0) {
    $("historyList").innerHTML = '<li class="empty">No calculations yet.</li>';
    return;
  }
  // Read from the top of the stack downwards (newest first).
  let html = "";
  for (let i = history.length - 1; i >= 0; i--) {
    const h = history[i];
    html += `<li>A=${h.A}, B=${h.B} &rarr; Sum=${h.Sum}, Carry=${h.Carry}</li>`;
  }
  $("historyList").innerHTML = html;
}

function renderSteps() {
  const r = lastResult;
  if (!r) {
    $("stepsCard").innerHTML = "<h2>Calculation steps</h2><p>Choose the inputs and press Calculate to see each step.</p>";
    return;
  }
  const total = r.A + r.B;
  const matches = truthTable[r.A * 2 + r.B].Sum === r.Sum &&
                  truthTable[r.A * 2 + r.B].Carry === r.Carry;
  $("stepsCard").innerHTML = `
    <h2>Calculation steps</h2>
    <p><b>Step 1:</b> Add the bits: ${r.A} + ${r.B} = ${total} (decimal)</p>
    <p><b>Step 2:</b> Sum = A XOR B = ${r.A} XOR ${r.B} = ${r.Sum}</p>
    <p><b>Step 3:</b> Carry = A AND B = ${r.A} AND ${r.B} = ${r.Carry}</p>
    <p><b>Step 4:</b> Combine as Carry Sum = ${r.Carry}${r.Sum} (binary) = ${total} (decimal)</p>
    <p class="verdict">${matches ? "Result matches the truth table." : "Result does not match the truth table."}</p>`;
}

/* ---------- Actions ---------- */
function toggleInput(index) {
  inputValues[index] = 1 - inputValues[index];   // flip 0 <-> 1 in the array
  lastResult = null;                              // inputs changed, old result is stale
  renderInputs(); renderOutputs(); renderSteps();
}

function calculate() {
  const A = inputValues[0];
  const B = inputValues[1];
  const out = halfAdd(A, B);

  lastResult = { A: A, B: B, Sum: out.Sum, Carry: out.Carry };
  history.push({ ...lastResult });                // push onto the stack

  renderOutputs(); renderSteps(); renderHistory();
}

function undoLast() {
  if (history.length === 0) return;
  history.pop();                                  // remove the top of the stack
  if (history.length > 0) {
    const top = history[history.length - 1];      // peek at the new top
    inputValues = [top.A, top.B];
    lastResult = { ...top };
  } else {
    inputValues = [0, 0];
    lastResult = null;
  }
  renderInputs(); renderOutputs(); renderSteps(); renderHistory();
}

function resetAll() {
  inputValues = [0, 0];
  lastResult = null;
  history = [];                                   // empty the stack
  renderInputs(); renderOutputs(); renderSteps(); renderHistory();
}

resetAll();
