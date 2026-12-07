export function publicAsset(path) {
  const normalized = String(path).replaceAll("\\", "/").replace(/^\/+/, "");
  return `${import.meta.env.BASE_URL}${normalized}`;
}

export function asset(path) {
  return publicAsset(`assets/${path}`);
}
