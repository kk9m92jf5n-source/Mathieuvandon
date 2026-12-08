window.SnipcartSettings = {
    publicApiKey: "YmEwNDNkMGItY2ZkOC00Y2ZhLTk4NDItYTQ0NDMxNzM4NzJhNjM5MzIyNzIwMjU3NjM1MDk2",
    currency: "eur",
    version: "3.7.1",
    loadStrategy: "on-user-interaction",
    modalStyle: "side",
    addProductBehavior: "none"
};

(() => {
    const interactionEvents = ["focus", "mouseover", "touchmove", "scroll", "keydown"];
    let loaded = false;

    function loadSnipcart() {
        if (loaded) {
            return;
        }
        loaded = true;
        interactionEvents.forEach((eventName) => {
            document.removeEventListener(eventName, loadSnipcart);
        });

        const container = document.querySelector("#snipcart");
        if (!container) {
            throw new Error("Le conteneur Snipcart est introuvable.");
        }

        container.dataset.apiKey = window.SnipcartSettings.publicApiKey;
        container.dataset.configAddProductBehavior = window.SnipcartSettings.addProductBehavior;
        const stylesheet = document.createElement("link");
        stylesheet.rel = "stylesheet";
        stylesheet.href = `https://cdn.snipcart.com/themes/v${window.SnipcartSettings.version}/default/snipcart.css`;
        stylesheet.onerror = () => console.error("La feuille de style Snipcart n’a pas pu être chargée.");
        document.head.append(stylesheet);

        const script = document.createElement("script");
        script.src = `https://cdn.snipcart.com/themes/v${window.SnipcartSettings.version}/default/snipcart.js`;
        script.async = true;
        script.onerror = () => console.error("Le script Snipcart n’a pas pu être chargé.");
        script.onload = () => {
            const snipcart = window.Snipcart;
            if (!snipcart || !snipcart.ready) {
                console.error("Le SDK Snipcart n’est pas disponible après son chargement.");
                return;
            }

            snipcart.ready
                .then(() => {
                    if (typeof window.initializeSnipcartShipping !== "function") {
                        throw new Error("Le gestionnaire des frais de livraison Snipcart est introuvable.");
                    }
                    window.initializeSnipcartShipping(snipcart);
                })
                .catch((error) => console.error("L’initialisation du panier Snipcart a échoué.", error));
        };
        document.head.append(script);
    }

    interactionEvents.forEach((eventName) => {
        document.addEventListener(eventName, loadSnipcart, { once: true });
    });
    window.setTimeout(loadSnipcart, 2750);
})();
