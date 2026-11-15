const blocks = [
    { width: 50, height: 40 },
    { width: 100, height: 100 },
    { width: 70, height: 60 },
    { width: 120, height: 80 },
    { width: 40, height: 120 }
];

const root = document.getElementById('wrapper');

function objToHtml(blockObj) {
    const rootEl = document.createElement('div');
    rootEl.classList.add('user');

    rootEl.style.width = blockObj.width + 'px';
    rootEl.style.height = blockObj.height + 'px';

    return rootEl;
}

for (let i = 0; i < blocks.length; i++) {
    const currentBlockObj = blocks[i];
    const currentBlockHTML = objToHtml(currentBlockObj);
    root.appendChild(currentBlockHTML);
}