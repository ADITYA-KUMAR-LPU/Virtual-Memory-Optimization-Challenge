function simulate() {
    const pagesInput = document.getElementById("pages").value.trim();
    const frameCount = parseInt(document.getElementById("frames").value);
    const algo = document.getElementById("algorithm").value;
    const result = document.getElementById("result");

    if (!pagesInput || isNaN(frameCount) || frameCount <= 0) {
        result.innerHTML = "⚠️ Please enter valid input!";
        return;
    }

    const pages = pagesInput.split(" ").map(Number);

    let frames = [];
    let fifoQueue = [];
    let lastUsed = {};
    let pageFaults = 0;

    let output = `<b>Algorithm:</b> ${algo}<br><br>`;

    pages.forEach((page, i) => {
        output += `<b>Step ${i + 1}:</b> Page ${page} → `;

        // HIT
        if (frames.includes(page)) {
            output += `<span style="color:lightgreen;">HIT</span><br>`;
            lastUsed[page] = i;
        }
        // PAGE FAULT
        else {
            pageFaults++;
            output += `<span style="color:#ffcccb;">PAGE FAULT</span><br>`;

            // Empty frame
            if (frames.length < frameCount) {
                frames.push(page);
                fifoQueue.push(page);
                lastUsed[page] = i;
                output += `Frame available → Insert ${page}<br>`;
            }
            // Replacement needed
            else {
                let victim;

                // FIFO
                if (algo === "FIFO") {
                    victim = fifoQueue.shift();
                }
                // LRU
                else if (algo === "LRU") {
                    victim = frames.reduce((a, b) =>
                        lastUsed[a] < lastUsed[b] ? a : b
                    );
                }
                // OPTIMAL
                else if (algo === "OPTIMAL") {
                    let future = pages.slice(i + 1);
                    let farthest = -1;
                    victim = frames[0];

                    frames.forEach(f => {
                        let nextUse = future.indexOf(f);
                        if (nextUse === -1) {
                            victim = f;
                            farthest = Infinity;
                        } else if (nextUse > farthest) {
                            farthest = nextUse;
                            victim = f;
                        }
                    });
                }

                frames[frames.indexOf(victim)] = page;
                fifoQueue = fifoQueue.filter(p => p !== victim);
                fifoQueue.push(page);
                delete lastUsed[victim];
                lastUsed[page] = i;

                output += `Replace ${victim} → Insert ${page}<br>`;
            }
        }

        output += `Frames: [ ${frames.join(" | ")} ]<br><hr>`;
    });

    output += `<b>Total Page Faults:</b> ${pageFaults}<br>`;
    output += `<b>Final Frames:</b> [ ${frames.join(" | ")} ]`;

    result.innerHTML = output;
}

function resetResult() {
    document.getElementById("result").innerHTML =
        "<i>🔄 Algorithm changed. Click Simulate.</i>";
}

function resetAll() {
    document.getElementById("pages").value = "";
    document.getElementById("frames").value = "";
    document.getElementById("algorithm").selectedIndex = 0;
    document.getElementById("result").innerHTML =
        "<i>🧹 Simulator reset. Enter new inputs.</i>";
}
