const pickupForm = document.querySelector("#formulaire-remise");
const pickupCheckbox = document.querySelector("#demande-remise");
const orderNumber = document.querySelector("#numero-commande");
const pickupSubmitButton = pickupForm.querySelector('button[type="submit"]');
const pickupStatus = document.querySelector("#statut-remise");
const pickupEmailLink = document.querySelector("#lien-email-remise");

pickupCheckbox.addEventListener("change", () => {
    orderNumber.disabled = !pickupCheckbox.checked;
    pickupSubmitButton.disabled = !pickupCheckbox.checked;
    if (!pickupCheckbox.checked) {
        pickupEmailLink.hidden = true;
        pickupStatus.hidden = true;
    }
});

pickupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const reference = orderNumber.value.trim();

    if (!pickupCheckbox.checked || !reference) {
        pickupStatus.textContent = "Coche la demande et indique le numéro de commande après ton paiement Snipcart.";
        pickupStatus.hidden = false;
        return;
    }

    const subject = "Demande de remise en main propre";
    const body = [
        "Bonjour Mathieu,",
        "",
        "Je souhaite demander une remise en main propre pour cette commande :",
        `Numéro de commande Snipcart : ${reference}`,
        "",
        "Je comprends que le règlement inclut la livraison Colissimo à domicile (5,50 €). Si ma demande de remise en main propre est acceptée, ces frais de livraison me seront intégralement remboursés sur ma carte."
    ].join("\n");

    pickupEmailLink.href = `mailto:mvandon@yahoo.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    pickupEmailLink.hidden = false;
    pickupStatus.textContent = "Ta demande est prête. Ouvre le lien ci-dessous pour l’envoyer depuis ton application e-mail.";
    pickupStatus.hidden = false;
});
