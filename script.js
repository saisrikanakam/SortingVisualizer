let array = [];
let history = []; 
let currentStepIndex = 0;
let isPlaying = false;
let timer = null;

// DOM Elements
const container = document.getElementById('container');
const stepCounter = document.getElementById('stepCounter');
const algoSelect = document.getElementById('algoSelect');
const playBtn = document.getElementById('playBtn');
const sizeSlider = document.getElementById('size');
const sizeValueLabel = document.getElementById('sizeValue');
const compCountLabel = document.getElementById('compCount');

// Event Listeners
document.getElementById('newArrayBtn').addEventListener('click', () => generateNewArray());
playBtn.addEventListener('click', toggleAutoPlay);
document.getElementById('prevBtn').addEventListener('click', () => step(-1));
document.getElementById('nextBtn').addEventListener('click', () => step(1));
algoSelect.addEventListener('change', resetData);
sizeSlider.addEventListener('input', () => {
    sizeValueLabel.innerText = sizeSlider.value;
    generateNewArray(parseInt(sizeSlider.value));
});

function generateNewArray(size = null) {
    const finalSize = size || parseInt(sizeSlider.value);
    // Values 10-100 for percentage-based heights
    array = Array.from({length: finalSize}, () => Math.floor(Math.random() * 85) + 10);
    resetData();
}

function resetData() {
    stopAutoPlay();
    currentStepIndex = 0;
    const algo = algoSelect.value;
    
    if (algo === 'bubble') history = bubbleSort([...array]);
    if (algo === 'selection') history = selectionSort([...array]);
    if (algo === 'insertion') history = insertionSort([...array]);
    
    updateUI(algo);
    render();
}

// Blue Shading Logic (HSL)
function getBlueShade(value) {
    const lightness = 85 - (value * 0.5); 
    return `hsl(210, 80%, ${lightness}%)`;
}

// --- Algorithms ---

function bubbleSort(arr) {
    let steps = [{arr: [...arr], indices: [], type: 'init', comps: 0}];
    let comps = 0;
    for (let i = 0; i < arr.length; i++) {
        for (let j = 0; j < arr.length - i - 1; j++) {
            comps++;
            steps.push({arr: [...arr], indices: [j, j + 1], type: 'compare', comps});
            if (arr[j] > arr[j + 1]) {
                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
                steps.push({arr: [...arr], indices: [j, j + 1], type: 'swap', comps});
            }
        }
    }
    return steps;
}

function selectionSort(arr) {
    let steps = [{arr: [...arr], indices: [], type: 'init', comps: 0}];
    let comps = 0;
    for (let i = 0; i < arr.length; i++) {
        let min = i;
        for (let j = i + 1; j < arr.length; j++) {
            comps++;
            steps.push({arr: [...arr], indices: [i, j], type: 'compare', comps});
            if (arr[j] < arr[min]) min = j;
        }
        [arr[i], arr[min]] = [arr[min], arr[i]];
        steps.push({arr: [...arr], indices: [i, min], type: 'swap', comps});
    }
    return steps;
}

function insertionSort(arr) {
    let steps = [{arr: [...arr], indices: [], type: 'init', comps: 0}];
    let comps = 0;
    for (let i = 1; i < arr.length; i++) {
        let key = arr[i];
        let j = i - 1;
        steps.push({arr: [...arr], indices: [i], type: 'compare', comps});

        while (j >= 0 && arr[j] > key) {
            comps++;
            arr[j + 1] = arr[j];
            steps.push({arr: [...arr], indices: [j, j + 1], type: 'swap', comps});
            j--;
        }
        arr[j + 1] = key;
        steps.push({arr: [...arr], indices: [j + 1], type: 'init', comps});
    }
    return steps;
}

// --- Render & Controls ---

function render() {
    const state = history[currentStepIndex];
    if (!state) return;

    container.innerHTML = '';
    state.arr.forEach((val, idx) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'bar-wrapper';

        const label = document.createElement('span');
        label.className = 'bar-label';
        label.innerText = array.length < 35 ? val : ''; // Only show numbers if not crowded

        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.style.height = `${val}%`;
        bar.style.backgroundColor = getBlueShade(val);

        if (state.indices.includes(idx)) {
            bar.classList.add(state.type);
            label.style.color = "white";
        }

        wrapper.appendChild(label);
        wrapper.appendChild(bar);
        container.appendChild(wrapper);
    });
    
    stepCounter.innerText = `Step: ${currentStepIndex} / ${history.length - 1}`;
    compCountLabel.innerText = state.comps;
}

function step(dir) {
    stopAutoPlay();
    let nextIdx = currentStepIndex + dir;
    if (nextIdx >= 0 && nextIdx < history.length) {
        currentStepIndex = nextIdx;
        render();
    }
}

function toggleAutoPlay() {
    isPlaying ? stopAutoPlay() : startAutoPlay();
}

function startAutoPlay() {
    isPlaying = true;
    playBtn.innerText = '⏸ Pause';
    const loop = () => {
        if (currentStepIndex < history.length - 1 && isPlaying) {
            currentStepIndex++;
            render();
            let speed = 1050 - document.getElementById('speed').value;
            timer = setTimeout(loop, speed);
        } else { stopAutoPlay(); }
    };
    loop();
}

function stopAutoPlay() {
    isPlaying = false;
    clearTimeout(timer);
    playBtn.innerText = '▶ Play';
}

function updateUI(algo) {
    const info = {
        bubble: { title: "Bubble Sort", comp: "O(n²)" },
        selection: { title: "Selection Sort", comp: "O(n²)" },
        insertion: { title: "Insertion Sort", comp: "O(n²)" }
    };
    document.getElementById('algoTitle').innerText = info[algo].title;
    document.getElementById('complexityLabel').innerText = info[algo].comp;
}

window.onload = () => generateNewArray();