function drawSingleCard() {
  const roll = Math.random() * 100;
  let selectedRarity = "common";

  if (roll < 5) {
    selectedRarity = "legendary";
  } else if (roll < 20) {
    selectedRarity = "epic";
  } else if (roll < 50) {
    selectedRarity = "rare";
  }

  const pool = CARDS_DATA.filter((c) => c.rarity === selectedRarity);
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
}

function generateBoosterPack(dayNumber) {
  const pack = [];

  for (let i = 0; i < 4; i++) {
    pack.push(drawSingleCard());
  }

  let fifthCard = drawSingleCard();
  if (dayNumber === 24) {
    const legendaries = CARDS_DATA.filter((c) => c.rarity === "legendary");
    fifthCard = legendaries[Math.floor(Math.random() * legendaries.length)];
  } else if (fifthCard.rarity === "common") {
    const nonCommon = CARDS_DATA.filter((c) => c.rarity !== "common");
    fifthCard = nonCommon[Math.floor(Math.random() * nonCommon.length)];
  }

  pack.push(fifthCard);
  return pack;
}
