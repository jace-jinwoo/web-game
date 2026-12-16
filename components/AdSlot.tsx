/**
 * 광고 자리 (아직 광고 코드는 넣지 않았어요).
 * - 게임 판·조작 버튼과 떨어진 곳(설명 글 사이, 목록 아래)에만 둬서 실수로 광고를 누르지 않게 해요.
 * - Vercel 환경 변수 NEXT_PUBLIC_ADS_ENABLED=1 이 되기 전에는 아무것도 그리지 않아요(빈 칸이 보이지 않게).
 * - 켜면 높이를 미리 잡아 두어 광고가 늦게 떠도 화면이 밀리지 않아요(CLS 방지).
 *   광고 단위 코드를 넣을 때는 아래 div 안에 <ins class="adsbygoogle" data-ad-slot="..."> 를 넣으면 돼요.
 */
export default function AdSlot({ id }: { id: string }) {
  if (process.env.NEXT_PUBLIC_ADS_ENABLED !== "1") return null;
  return (
    <aside className="ad-slot" data-ad-position={id} aria-label="광고">
      <span className="ad-label">광고</span>
    </aside>
  );
}
