// Local files only. Never insert user-provided content as markup.
const input = document.querySelector("input");
const list = document.querySelector("section");
async function readNote(file) {
  if (file.size > 20 * 1024 * 1024) throw Error();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const data = new DataView(bytes.buffer);
  if (data.getUint32(0) !== 0x89504e47 || data.getUint32(4) !== 0x0d0a1a0a)
    throw Error();
  const prefix = "Description\0\0\0\0\0";
  const decode = new TextDecoder();
  let note = "";
  for (let pos = 8; pos + 12 <= bytes.length;) {
    const size = data.getUint32(pos);
    if (pos + 12 + size > bytes.length) throw Error();
    const type = decode.decode(bytes.subarray(pos + 4, pos + 8));
    if (type === "IEND") return note;
    if (type === "iTXt" && size <= 512) {
      const text = decode.decode(bytes.subarray(pos + 8, pos + 8 + size));
      if (text.startsWith(prefix)) note = text.slice(prefix.length);
    }
    pos += 12 + size;
  }
  throw Error();
}
input.addEventListener("change", async () => {
  const files = Array.from(input.files);
  list.replaceChildren();
  input.value = "";
  for (const file of files) {
    const card = document.createElement("article");
    const message = document.createElement("p");
    card.append(message);
    list.append(card);
    try {
      const note = await readNote(file);
      if (!card.isConnected) return;
      const image = new Image();
      image.alt = "받은 사진";
      const url = URL.createObjectURL(file);
      image.onload = image.onerror = () => URL.revokeObjectURL(url);
      image.src = url;
      card.prepend(image);
      message.textContent = note || "함께 온 편지가 없어요.";
    } catch {
      message.textContent = "PNG 원본을 열어 주세요.";
    }
  }
});
