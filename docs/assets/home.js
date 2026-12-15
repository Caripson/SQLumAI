const button = document.querySelector("[data-copy]");

if (button && navigator.clipboard) {
    const code = document.getElementById(button.dataset.copy);
    const label = button.querySelector("[aria-live]");
    let resetLabel;

    button.hidden = false;
    button.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(code.textContent);
            label.textContent = "Copied";
        } catch {
            label.textContent = "Select code to copy";
        }

        window.clearTimeout(resetLabel);
        resetLabel = window.setTimeout(() => { label.textContent = "Copy"; }, 2500);
    });
}
