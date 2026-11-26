import ToJyutping from "to-jyutping";
import { createRubyfield, segmentsToRanges } from "rubyfield";

import type { Annotate, RubyOptions } from "rubyfield";

import "./converter.css";

const cantoneseInput = document.getElementById("cantonese-input") as HTMLElement;
const jyutpingOutput = document.getElementById("jyutping-output") as HTMLOutputElement;
const ipaOutput = document.getElementById("ipa-output") as HTMLOutputElement;

type DisplayMode = "display-mode-separate" | "display-mode-ruby-jyutping" | "display-mode-ruby-ipa";

const annotateFunctions = {
  "display-mode-separate": () => [],
  "display-mode-ruby-jyutping": text => segmentsToRanges(ToJyutping.getJyutpingList(text)),
  "display-mode-ruby-ipa": text => segmentsToRanges(ToJyutping.getIPAList(text)),
} satisfies Record<DisplayMode, Annotate>;

const brackets = {
  "display-mode-separate": {},
  "display-mode-ruby-jyutping": { before: { text: "(" }, after: { text: ")" } },
  "display-mode-ruby-ipa": { before: { text: "[" }, after: { text: "]" } },
} satisfies Record<DisplayMode, RubyOptions["rp"]>;

// Browser may remember a user's previous choice
const initialDisplayMode = (document.querySelector("input[name='display-mode']:checked") as HTMLInputElement).id as DisplayMode;

const ipaSeparators = /([.|‖])/;

const cantoneseField = createRubyfield(cantoneseInput, {
  onUpdate(value) {
    jyutpingOutput.value = ToJyutping.getJyutpingText(value);

    ipaOutput.textContent = "";
    for (const segment of ToJyutping.getIPAText(value).split(ipaSeparators)) {
      if (ipaSeparators.test(segment)) {
        const span = document.createElement("span");
        span.textContent = segment;
        ipaOutput.appendChild(span);
        ipaOutput.appendChild(document.createElement("wbr"));
      } else {
        ipaOutput.appendChild(document.createTextNode(segment));
      }
    }
  },
  annotate: annotateFunctions[initialDisplayMode],
  ruby: { rp: brackets[initialDisplayMode] },
});

for (const radioDisplayMode of document.querySelectorAll("input[name='display-mode']") as NodeListOf<HTMLInputElement>) {
  radioDisplayMode.addEventListener("change", () => {
    const newDisplayMode = (document.querySelector("input[name='display-mode']:checked") as HTMLInputElement).id as DisplayMode;
    cantoneseField.setOptions({
      annotate: annotateFunctions[newDisplayMode],
      ruby: { rp: brackets[newDisplayMode] },
    });
  });
}

for (const btnCopy of document.getElementsByClassName("btn-copy") as HTMLCollectionOf<HTMLButtonElement>) {
  btnCopy.addEventListener("click", () => {
    navigator.clipboard.writeText(document.getElementById((btnCopy.previousElementSibling as HTMLLabelElement).htmlFor)!.textContent!);
    btnCopy.dataset["tip"] = "已複製！";
    btnCopy.classList.remove("tooltip-open-temporarily");
    btnCopy.offsetWidth; // Trigger DOM reflow
    btnCopy.classList.add("tooltip-open-temporarily");
  });
}
