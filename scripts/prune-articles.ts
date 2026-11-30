import { getCliClient } from "sanity/cli";
const client = getCliClient({ apiVersion: "2025-01-01" });
const KEEP_TITLES = ["Artículo 001", "Artículo de prueba 02", "Artículo de prueba 35", "NO ES PRUEBA"];

async function main() {
  const all = await client.fetch<{ _id: string; title: string; isSeed?: boolean; assetId?: string }[]>(
    `*[_type=="article" && !(_id in path("drafts.**"))]{_id,title,isSeed,"assetId":cover.asset._ref}`,
  );
  const doomed = all.filter((a) => a.isSeed === true && !KEEP_TITLES.includes(a.title));
  const ids = new Set(doomed.map((a) => a._id));
  const tx = client.transaction();
  for (const a of doomed) { tx.delete(a._id); tx.delete(`drafts.${a._id}`); }
  await tx.commit();
  let assets = 0;
  for (const assetId of new Set(doomed.flatMap((a) => a.assetId ?? []))) {
    if ((await client.fetch<number>(`count(*[references($id)])`, { id: assetId })) === 0) { await client.delete(assetId); assets++; }
  }
  console.log(`Borrados ${ids.size} de ${all.length} artículos, ${assets} imágenes.`);
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
