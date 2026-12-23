"use strict";

let config = null;

document.addEventListener(
    "DOMContentLoaded",
    initialize
);

async function initialize() {

    try {

        const response =
            await fetch("measurements.json");

        if (!response.ok) {
            throw new Error(
                `HTTP ${response.status}`
            );
        }

        config =
            await response.json();

        buildApplication();

    }
    catch (error) {

        console.error(error);

        document
            .getElementById("app")
            .innerHTML =
            `
            <div class="error">
                Kunde inte läsa measurements.json
            </div>
            `;
    }
}

/********************************************************
 * APPLICATION
 ********************************************************/

function buildApplication() {

    const app =
        document.getElementById("app");

    app.innerHTML =
    `
    <div class="app-shell">

        <div class="app-card">

            <h2>
                ${config.application.name}
            </h2>

            <div class="app-layout">

                <div class="form-panel">

                    <div id="measurementContainer">
                    </div>

                    <hr>

                    <div id="pregnancyContainer">
                    </div>

                    <hr>

                    <div class="buttons">

                        <button id="btnGenerate">
                            Generera
                        </button>

                        <button id="btnClear">
                            Rensa
                        </button>

                        <button id="btnCopy">
                            Kopiera
                        </button>

                    </div>

                    <hr>

                    <div id="resultContainer">
                    </div>

                    <hr>

                    <div class="footer">

                        * avser obligatoriskt fält. Instruktionerna anpassade för användning med Philips (f.d. Carestream) Vue PACS.

                        <br><br>

                        Skapad av

                        <a
                            href="${config.application.authorUrl}"
                            target="_blank"
                            rel="noopener noreferrer">

                            ${config.application.author}

                        </a>

                        <br>

                        Senast uppdaterad
                        ${config.application.lastUpdated}

                    </div>

                </div>

                <aside id="helpPanel">

                    <div class="help-card">

                        Välj ett fält för att visa
                        instruktioner och bildexempel.

                    </div>

                </aside>

            </div>

            <div
                id="imageModal"
                class="image-modal">

                <span
                    id="imageModalClose">

                    ×

                </span>

                <img
                    id="imageModalImage"
                    class="image-modal-content">

            </div>

        </div>

    </div>
    `;

    buildMeasurements();

    buildPregnancyOptions();

    registerEvents();

}


/********************************************************
 * MEASUREMENTS
 ********************************************************/

function buildMeasurements() {

    const container =
        document.getElementById(
            "measurementContainer"
        );

    const measurements =
        [...config.measurements]
        .sort(
            (a, b) =>
                a.displayOrder -
                b.displayOrder
        );

    let currentSection =
        null;

    measurements.forEach(
        measurement => {

            if (
                currentSection !==
                measurement.section
            ) {

                currentSection =
                    measurement.section;

                container
                    .insertAdjacentHTML(
                        "beforeend",
                        `
                        <h3 class="section-heading">
                            ${currentSection}
                        </h3>
                        `
                    );

            }

            container
                .insertAdjacentHTML(
                    "beforeend",
                    `
                    <div class="form-row">

                        <label
                            for="${measurement.fieldId}">

                            ${measurement.label}

                        </label>

                        <input
                            id="${measurement.fieldId}"
                            type="text">

                        <span>
                            ${measurement.unit}
                            ${
                                measurement.required
                                ? "*"
                                : ""
                            }
                        </span>

                    </div>
                    `
                );

        }
    );

}

/********************************************************
 * PREGNANCY
 ********************************************************/

function buildPregnancyOptions() {

    const container =
        document.getElementById(
            "pregnancyContainer"
        );

    config
        .pregnancyOptions
        .forEach(
            (
                option,
                index
            ) => {

                container
                    .insertAdjacentHTML(
                        "beforeend",
                        `
                        <label>

                            <input
                                type="radio"
                                name="pregnancy"
                                value="${option.value}"
                                ${
                                    index === 0
                                    ? "checked"
                                    : ""
                                }>

                            ${option.label}

                        </label>

                        <br>
                        `
                    );
            }
        );
}

/********************************************************
 * EVENTS
 ********************************************************/

function registerEvents() {

    config.measurements.forEach(
        measurement => {

            document
                .getElementById(
                    measurement.fieldId
                )
                .addEventListener(
                    "focus",
                    () =>
                        showMeasurementInfo(
                            measurement
                        )
                );

        }
    );

    document
        .getElementById(
            "btnGenerate"
        )
        .addEventListener(
            "click",
            generateReport
        );

    document
        .getElementById(
            "btnCopy"
        )
        .addEventListener(
            "click",
            copyReport
        );

    document
        .getElementById(
            "btnClear"
        )
        .addEventListener(
            "click",
            clearForm
        );

    document.addEventListener(
        "click",
        event => {

            if (
                event.target.id ===
                "imageModal"
            ) {

                closeImageModal();

            }

            if (
                event.target.id ===
                "imageModalClose"
            ) {

                closeImageModal();

            }

            if (
                event.target.id ===
                "imageModalImage"
            ) {

                closeImageModal();

            }

        }
    );

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key ===
                "Escape"
            ) {

                closeImageModal();

            }

        }
    );

}

/********************************************************
 * HELP PANEL
 ********************************************************/

function showMeasurementInfo(
    measurement
) {

    document
        .getElementById(
            "helpPanel"
        )
        .innerHTML =
        `
        <div class="help-card">

            <h4>
                ${measurement.label}
            </h4>

            <p>
                ${measurement.instruction}
            </p>

            <img
                class="measurement-image"
                src="${measurement.thumbnail}"
                alt="${measurement.label}"
                onclick="showImageModal('${measurement.fullImage}')">

            <p class="image-caption">
                Klicka på bilden för förstoring
            </p>

        </div>
        `;
}

/********************************************************
 * VALIDATION
 ********************************************************/

function isValidNumber(
    value
) {

    return /^(\d{1,2})([.,]\d)?$/
        .test(
            value.trim()
        );
}

function validateForm() {

    for (
        const measurement
        of config.measurements
    ) {

        const value =
            document
                .getElementById(
                    measurement.fieldId
                )
                .value
                .trim();

        if (
            measurement.required &&
            value === ""
        ) {

            alert(
                `${measurement.label} är obligatorisk.`
            );

            return false;
        }

        if (
            value !== "" &&
            !isValidNumber(
                value
            )
        ) {

            alert(
                `Felaktigt värde för ${measurement.label}`
            );

            return false;
        }
    }

    return true;
}

/********************************************************
 * HELPERS
 ********************************************************/

function getValue(
    fieldId
) {

    const element =
        document.getElementById(
            fieldId
        );

    if (
        !element ||
        element.value.trim() === ""
    ) {
        return null;
    }

    const value =
        parseFloat(
            element.value
                .replace(",", ".")
        );

    return isNaN(value)
        ? null
        : value;
}

/********************************************************
 * CALCULATIONS
 ********************************************************/

function calculateOutputSum() {

    const definition =
        config
            .calculations
            .outputSum;

    return definition
        .fields
        .reduce(
            (
                sum,
                fieldId
            ) =>
                sum +
                (
                    getValue(fieldId)
                    || 0
                ),
            0
        );
}

/********************************************************
 * REPORT
 ********************************************************/

function generateReport() {

    if (
        !validateForm()
    ) {
        return;
    }

    const sagittalIn =
        getValue(
            "txtSagittalIn"
        );

    const diameterTransversa =
        getValue(
            "txtDiameterTransversa"
        );

    const sagittalOut =
        getValue(
            "txtSagittalOut"
        );

    const symphysisCoccyx =
        getValue(
            "txtSymphysisCoccyx"
        );

    const intertuber =
        getValue(
            "txtIntertuber"
        );

    const interspinae =
        getValue(
            "txtInterspinae"
        );

    let report =
`${config.reportTemplate.header}

${config.reportTemplate.comparisonText}
---
${new Date().toLocaleDateString("sv-SE")}: ${config.reportTemplate.protocolText}

Sagittal ingångsdiameter: ${sagittalIn} cm
`;

    if (
        diameterTransversa !== null
    ) {

        report +=
`Diameter transversa: ${diameterTransversa} cm
`;
    }

    report += `
`;

    if (
        symphysisCoccyx !== null
    ) {

        report +=
`Sagittal utgångsdiameter: ${sagittalOut} cm (avståndet symfysen-coccyxspetsen: ${symphysisCoccyx} cm)
`;

    }
    else {

        report +=
`Sagittal utgångsdiameter: ${sagittalOut} cm
`;

    }

    report +=
`Intertuberavstånd: ${intertuber} cm
Interspinaeavstånd: ${interspinae} cm
--------------------------------------------------------------------------
${config.calculations.outputSum.label}: ${calculateOutputSum().toFixed(config.calculations.outputSum.decimals)} ${config.calculations.outputSum.unit}
`;

    const selected =
        document.querySelector(
            'input[name="pregnancy"]:checked'
        );

    const pregnancy =
        config
            .pregnancyOptions
            .find(
                option =>
                    option.value ===
                    selected.value
            );

    if (
        pregnancy.reportText
    ) {

        report +=
            "\n" +
            pregnancy.reportText;
    }

    document
        .getElementById(
            "resultContainer"
        )
        .innerHTML =
        `
        <b>Resultat</b>

        <br><br>

        <textarea
            id="txtResults"
            readonly>${report}</textarea>
        `;
}

/********************************************************
 * COPY
 ********************************************************/

async function copyReport() {

    const box =
        document.getElementById(
            "txtResults"
        );

    if (!box)
        return;

    await navigator
        .clipboard
        .writeText(
            box.value
        );

}

/********************************************************
 * IMAGE MODAL
 ********************************************************/

function showImageModal(
    imageUrl
) {

    document
        .getElementById(
            "imageModalImage"
        )
        .src =
        imageUrl;

    document
        .getElementById(
            "imageModal"
        )
        .style
        .display =
        "flex";

}

function closeImageModal() {

    document
        .getElementById(
            "imageModal"
        )
        .style
        .display =
        "none";

}

/********************************************************
 * CLEAR
 ********************************************************/

function clearForm() {

    location.reload();

}