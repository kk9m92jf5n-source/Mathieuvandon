const navigationLinks = document.querySelectorAll(".navigation-accueil a");
const viewportQuery = window.matchMedia("(max-width: 759px), (pointer: coarse) and (max-width: 1024px)");
const photosByOrientation = {
    portrait: [1, 3, 5, 6, 8, 9, 10, 11, 16, 18, 20, 24],
    landscape: [2, 4, 7, 12, 13, 14, 15, 17, 19, 21, 22, 23]
};
const currentPhotos = { portrait: 1, landscape: 14 };

function getOrientation() {
    return viewportQuery.matches ? "portrait" : "landscape";
}

function setBackgroundPhoto(photoNumber) {
    const orientation = getOrientation();
    const propertyName = orientation === "portrait"
        ? "--photo-accueil-portrait"
        : "--photo-accueil-paysage";

    document.body.style.setProperty(
        propertyName,
        `url("images/image%20(${photoNumber}).jpg")`
    );
    currentPhotos[orientation] = photoNumber;
}

function showAnotherPhoto() {
    const orientation = getOrientation();
    const availablePhotos = photosByOrientation[orientation]
        .filter((photoNumber) => photoNumber !== currentPhotos[orientation]);
    const nextPhoto = availablePhotos[Math.floor(Math.random() * availablePhotos.length)];

    setBackgroundPhoto(nextPhoto);
}

navigationLinks.forEach((link) => {
    link.addEventListener("pointerenter", showAnotherPhoto);
    link.addEventListener("focus", showAnotherPhoto);
});
