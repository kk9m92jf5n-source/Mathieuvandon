const photoNumber = Number(new URLSearchParams(window.location.search).get("photo"));
const productContent = document.querySelector("#contenu-produit");
const productError = document.querySelector("#erreur-produit");
const standardFormats = [
    { value: "30x40", label: "30 × 40 cm", price: 30 },
    { value: "50x70", label: "50 × 70 cm", price: 50 }
];
const narrowFormats = [
    { value: "30x20", label: "30 × 20 cm", price: 30 },
    { value: "60x40", label: "60 × 40 cm", price: 50 }
];
const narrowPhotoNumbers = new Set([12, 21, 23]);
const publicSiteUrl = "https://kk9m92jf5n-source.github.io/Mathieuvandon/";
const productNames = {
    1: "Praia 02",
    2: "Praia 06",
    3: "Praia 01",
    6: "Centro 02",
    7: "Patagonia 02",
    8: "Patagonia 01",
    10: "Altiplano 09",
    11: "Altiplano 01",
    12: "Altiplano 02",
    13: "Altiplano 03",
    15: "Altiplano 06",
    16: "Altiplano 04",
    17: "Altiplano 05",
    18: "Praia 04",
    19: "Praia 08",
    20: "MAC Niteroi 01",
    21: "MAC Niteroi 02",
    23: "Praia 07",
    24: "Praia 05",
    25: "Photographie 25"
};

if (!Number.isInteger(photoNumber) || photoNumber < 1 || photoNumber > 25 || !productNames[photoNumber]) {
    productContent.hidden = true;
    productError.hidden = false;
} else {
    const productImage = document.querySelector("#image-produit");
    const productTitle = document.querySelector("#titre-produit");
    const priceDisplay = document.querySelector("#prix-produit");
    const cartButton = document.querySelector("#ajouter-au-panier");
    const productName = productNames[photoNumber];
    const availableFormats = narrowPhotoNumbers.has(photoNumber) ? narrowFormats : standardFormats;
    const formatOptions = document.querySelectorAll(".format-option");

    formatOptions.forEach((option, index) => {
        const format = availableFormats[index];
        const input = option.querySelector('input[name="format"]');
        input.value = format.value;
        option.querySelector("span").textContent = `${format.label} — ${format.price} €`;
    });
    const selectedFormatInputs = document.querySelectorAll('input[name="format"]');

    function setItemAttributes(button, format) {
        button.dataset.itemId = `photo-${photoNumber}-${format.value}`;
        button.dataset.itemName = `${productName} — ${format.label}`;
        button.dataset.itemPrice = String(format.price);
        button.dataset.itemUrl = `${publicSiteUrl}produit.html?photo=${photoNumber}`;
        button.dataset.itemImage = `${publicSiteUrl}images/image%20(${photoNumber}).jpg`;
        button.dataset.itemDescription = "Tirage pigmentaire sur papier Hahnemühle.";
        button.dataset.itemShippable = "false";
    }

    function sizeImageBorder() {
        const imageLength = Math.max(productImage.clientWidth, productImage.clientHeight);

        if (imageLength > 0) {
            productImage.style.borderWidth = `${imageLength / 30}px`;
        }
    }

    productImage.addEventListener("load", sizeImageBorder, { once: true });
    window.addEventListener("resize", sizeImageBorder);
    const imageFrameObserver = new ResizeObserver(sizeImageBorder);
    imageFrameObserver.observe(document.querySelector(".produit-image-frame"));
    productImage.src = `images/image%20(${photoNumber}).jpg`;
    productImage.alt = productName;
    productTitle.textContent = productName;
    document.title = `${productName} — Mathieu Vandon`;

    if (productImage.complete && productImage.naturalWidth > 0) {
        sizeImageBorder();
    }

    function updatePrice() {
        const selectedFormat = document.querySelector('input[name="format"]:checked');
        const format = availableFormats.find((availableFormat) => availableFormat.value === selectedFormat.value);
        priceDisplay.textContent = `${format.price} €`;
        setItemAttributes(cartButton, format);
    }

    selectedFormatInputs.forEach((input) => {
        input.addEventListener("change", updatePrice);
    });

    updatePrice();
}
