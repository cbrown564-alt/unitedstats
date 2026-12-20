/** First season of the curated assists series. Later event coverage can still be partial. */
export const ASSISTS_RECORDED_FROM = "1987-88";
export function assistSeason(row: {season:string}) {
  return row.season >= ASSISTS_RECORDED_FROM;
}
