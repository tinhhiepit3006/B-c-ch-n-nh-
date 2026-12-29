import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CloudFog,
  Compass,
  Footprints,
  Gift,
  KeyRound,
  Mountain,
  PawPrint,
  ShieldCheck,
  Star,
  Trees,
  Undo2,
  UserRoundCheck,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import {
  drawDad,
  drawGiftProp,
  drawHomeCottage,
  drawKeyProp,
  drawPatrolWolf,
} from '../game/drawEntities';
import type { DadState, UiTheme } from '../game/types';

interface GuideBookModalProps {
  uiTheme?: UiTheme;
  onClose: () => void;
}

type GuideTab = 'gameplay' | 'terrain' | 'items' | 'animals' | 'modes';

const TABS: Array<{ id: GuideTab; label: string; icon: typeof BookOpen }> = [
  { id: 'gameplay', label: 'Lối chơi', icon: Compass },
  { id: 'terrain', label: 'Địa hình', icon: Mountain },
  { id: 'items', label: 'Vật phẩm', icon: KeyRound },
  { id: 'animals', label: 'Động vật', icon: PawPrint },
  { id: 'modes', label: 'Chế độ', icon: Star },
];

type SpriteKind = 'home' | 'dad' | 'key' | 'berry' | 'flower' | 'wolf';

function GuideSprite({ kind, uiTheme = 'xianxia' }: { kind: SpriteKind; uiTheme?: UiTheme }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 72;
    const h = 64;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    const start = performance.now();
    let lastDraw = 0;

    const draw = (now: number) => {
      if (document.hidden || (lastDraw !== 0 && now - lastDraw < 66)) {
        rafId = requestAnimationFrame(draw);
        return;
      }
      lastDraw = now;
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);

      if (kind === 'home') {
        drawHomeCottage(ctx, w * 0.5, 48, 0.85, t, false, false);
      } else if (kind === 'dad') {
        const dadState: DadState = {
          active: true,
          walking: false,
          gx: 0,
          gy: 0,
          targetGX: 0,
          targetGY: 0,
          path: [],
          stepFrom: { gx: 0, gy: 0 },
          stepTo: { gx: 0, gy: 0 },
          stepTimer: 0,
          facing: 1,
          phase: 0,
        };
        drawDad(ctx, w * 0.5, 59, dadState, uiTheme === 'cute' ? 0.37 : 0.32, t, false, uiTheme);
      } else if (kind === 'key') {
        drawKeyProp(ctx, w * 0.5, 42, 1.05, t);
      } else if (kind === 'berry') {
        drawGiftProp(ctx, 'berry', w * 0.5, 44, 1.2, t);
      } else if (kind === 'flower') {
        drawGiftProp(ctx, 'flower', w * 0.5, 44, 1.2, t);
      } else if (kind === 'wolf') {
        drawPatrolWolf(ctx, w * 0.5, 50, 1, 0.85, t);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [kind, uiTheme]);

  return (
    <canvas
      ref={ref}
      className="h-16 w-[72px] shrink-0 rounded-xl border border-[#3B251B]/12 bg-[#F8EFE0]"
      aria-hidden="true"
    />
  );
}

export function GuideBookModal({ uiTheme = 'xianxia', onClose }: GuideBookModalProps) {
  const [tab, setTab] = useState<GuideTab>('gameplay');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1B14]/48 px-3 py-5 backdrop-blur-[2px] sm:px-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-[740px] flex-col overflow-hidden rounded-2xl border-2 border-[#3B251B] bg-[#FFFCF5] text-[#3B251B] shadow-[0_14px_38px_rgba(43,27,20,0.38)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-modal-title"
      >
        {/* Book Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#3B251B]/15 bg-[#F5E8D0] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#3B251B] bg-[#C85E54] text-[#FFFDF8] shadow-[0_2px_0_#3B251B]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 id="guide-modal-title" className="font-display text-xl font-bold sm:text-2xl">
                Kệ sách hướng dẫn
              </h2>
              <p className="text-xs font-medium text-[#6A4A35]">
                Cẩm nang lối chơi, địa hình, vật phẩm và các loài thú trong rừng
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#3B251B]/15 bg-white/70 text-[#3B251B] transition hover:bg-white"
            aria-label="Đóng kệ sách"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category Tabs */}
        <nav
          className="flex gap-1.5 overflow-x-auto border-b border-[#3B251B]/12 bg-[#FAF2E4] px-4 py-2.5 sm:px-6"
          aria-label="Mục lục cẩm nang"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-bold transition ${
                  active
                    ? 'border-[#3B251B] bg-[#3B251B] text-[#FFFDF8]'
                    : 'border-transparent bg-white/70 text-[#5C402C] hover:border-[#3B251B]/25 hover:bg-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Scrollable Book Page Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {tab === 'gameplay' && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 rounded-xl border border-[#3B251B]/12 bg-[#FBF4E7] p-4 sm:flex-row sm:items-center">
                <GuideSprite kind="home" />
                <div>
                  <h3 className="font-display text-base font-bold">Mục tiêu chính</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#5C402C]">
                    Đưa bé gái từ điểm xuất phát về tới <strong>ngôi nhà</strong> trước khi hết bước.
                    Nhấp trực tiếp vào ô muốn đến hoặc dùng phím <strong>WASD / Mũi tên</strong> để đi từng bước.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-xl border border-[#2E7D52]/25 bg-[#F2FAF5] p-4 sm:flex-row sm:items-center">
                <GuideSprite kind="dad" uiTheme={uiTheme} />
                <div>
                  <h3 className="font-display text-base font-bold text-[#245C3E]">
                    Người đồng hành: Ba của bé
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C402C]">
                    Luôn đợi bé ở nhà. Khi bé dùng vật phẩm <strong>Ba đến đón</strong>, ba sẽ đi ra đứng ở một ô trống gần nhà và vẫy tay đón bé về nhà an toàn (mở được cả khi nhà đang khóa).
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#3B251B]/12 bg-white p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#9A630A]">
                    <ShieldCheck className="h-4.5 w-4.5 shrink-0" />
                    <span>Trạm nghỉ (Safe Point)</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C402C]">
                    Mỗi trạm cộng thêm số bước hiển thị trên biển báo. Bạn cần cân nhắc chọn nhánh đường
                    có trạm nghỉ lợi nhất để đủ bước về nhà mà không bị sói bắt.
                  </p>
                </div>

                <div className="rounded-xl border border-[#3B251B]/12 bg-white p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#C68610]">
                    <Star className="h-4.5 w-4.5 shrink-0 fill-[#F5B935]" />
                    <span>Cách tính sao mỗi Map</span>
                  </div>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#5C402C]">
                    <li>• <strong>Map thường</strong>: dư ≥ 5 bước (3★), dư ≥ 3 bước (2★), còn lại (1★).</li>
                    <li>• <strong>Map có quà</strong>: nhặt đủ quà và dư ≥ 3 bước để đạt <strong>3★</strong>.</li>
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-[#3B251B]/12 bg-white p-4">
                <p className="text-xs font-bold text-[#3B251B]">Phím tắt nhanh</p>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-[#5C402C] sm:grid-cols-4">
                  <div className="rounded-lg bg-[#F8EFE0] px-2.5 py-1.5 text-center">
                    <strong>1</strong>: Đôi giày (+2 bước)
                  </div>
                  <div className="rounded-lg bg-[#F8EFE0] px-2.5 py-1.5 text-center">
                    <strong>2</strong>: Gọi ba ra đón
                  </div>
                  <div className="rounded-lg bg-[#F8EFE0] px-2.5 py-1.5 text-center">
                    <strong>3</strong>: Lùi về trạm nghỉ
                  </div>
                  <div className="rounded-lg bg-[#F8EFE0] px-2.5 py-1.5 text-center">
                    <strong>R</strong>: Chơi lại Map
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'terrain' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-[#3B251B]/12 bg-white p-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E1F2DC] text-[#3B7A3E]">
                  <Footprints className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Thảm cỏ</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5C402C]">
                    Đường đi an toàn nhất, mỗi ô tốn <strong>1 bước</strong>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[#3B251B]/12 bg-white p-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDE0CF] text-[#6E4B2B]">
                  <Footprints className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Bùn lầy (2 bước)</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5C402C]">
                    Lội qua bùn bị lún nên mỗi ô tốn tới <strong>2 bước</strong>. Hãy vòng tránh nếu thiếu bước.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[#3B251B]/12 bg-white p-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DDF0F9] text-[#2B6F99]">
                  <Waves className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Sông &amp; Cầu gỗ</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5C402C]">
                    Sông không thể lội qua. <strong>Cầu gỗ yếu (1×)</strong> sẽ gãy ngay sau khi bé bước rời khỏi đó.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[#3B251B]/12 bg-white p-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E7E5E0] text-[#5B5852]">
                  <Mountain className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Núi &amp; Cây</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5C402C]">
                    Tạo thành các cụm vách chắn và lối rẽ, bắt buộc bé phải tính đường vòng hợp lý.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[#3B251B]/12 bg-white p-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DCEFD8] text-[#2E7D52]">
                  <Trees className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Bụi cỏ (Ẩn thân)</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5C402C]">
                    Đi vào được (tốn 1 bước). Khi có <strong>sói tuần tra</strong>, đứng trong bụi cỏ giúp bé ẩn thân an toàn.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[#3B251B]/12 bg-white p-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAEFF3] text-[#4C6275]">
                  <CloudFog className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Sương mù</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5C402C]">
                    Xuất hiện ở một số màn cao (từ Map 6 trở đi). Các ô sẽ dần sáng rõ khi bé tiến lại gần.
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === 'items' && (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#3B251B]/12 bg-white p-3.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E4F3EA] text-[#2F6F4E]">
                    <Footprints className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="mt-2 text-sm font-bold">Đôi giày [1]</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C402C]">
                    Cộng ngay <strong>+2 bước</strong> để vượt qua đoạn bùn hoặc về kịp nhà.
                  </p>
                </div>

                <div className="rounded-xl border border-[#3B251B]/12 bg-white p-3.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FDF1D6] text-[#9E670B]">
                    <UserRoundCheck className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="mt-2 text-sm font-bold">Ba đến đón [2]</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C402C]">
                    Ba bước ra gần nhà đón bé. Gặp ba sẽ hoàn thành màn ngay (mở cả khi nhà khóa).
                  </p>
                </div>

                <div className="rounded-xl border border-[#3B251B]/12 bg-white p-3.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E4EFFA] text-[#2F5F8E]">
                    <Undo2 className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="mt-2 text-sm font-bold">Lùi trạm [3]</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C402C]">
                    Đưa bé trở về <strong>trạm nghỉ</strong> gần nhất nếu lỡ đi sai nhánh đường.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#C85E54]/20 bg-[#FFF6F0] px-4 py-3 text-xs leading-relaxed text-[#5C402C]">
                Vật phẩm hỗ trợ <strong>dùng là hết</strong> (không tự hồi qua màn chơi) và chỉ mở khóa khi <strong>đăng nhập Google</strong>. Tài khoản mới được tặng <strong>5 mỗi loại</strong>; làm <strong>Nhiệm vụ ngày</strong> hoặc nhận <strong>Quà 7 ngày</strong> để tích thêm! Chưa đăng nhập chỉ chơi được đến <strong>Map 20</strong>.
              </div>

              <div className="flex flex-col gap-3 rounded-xl border border-[#3B251B]/12 bg-[#FBF4E7] p-4 sm:flex-row sm:items-center">
                <GuideSprite kind="key" />
                <div>
                  <h3 className="text-sm font-bold">Chìa khóa vàng</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5C402C]">
                    Ở màn có ổ khóa trên cửa nhà, bé phải nhặt <strong>Chìa khóa</strong> trước rồi mới vào được nhà.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-xl border border-[#3B251B]/12 bg-[#FBF4E7] p-4 sm:flex-row sm:items-center">
                <div className="flex shrink-0 gap-2">
                  <GuideSprite kind="berry" />
                  <GuideSprite kind="flower" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold">
                    <Gift className="h-4 w-4 text-[#C24558]" />
                    <span>Quà cho mẹ (dâu tây &amp; hoa cúc)</span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5C402C]">
                    Không bắt buộc để qua màn, nhưng hãy gom đủ cả 2 món quà và về nhà dư từ 3 bước để đạt <strong>3 sao</strong>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === 'animals' && (
            <div className="space-y-3">
              <div className="flex flex-col gap-3 rounded-xl border border-[#C9443A]/25 bg-[#FFF6F4] p-4 sm:flex-row sm:items-center">
                <GuideSprite kind="wolf" />
                <div>
                  <h3 className="font-display text-base font-bold text-[#9E261E]">
                    Sói phục kích &amp; Sói tuần tra
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C402C]">
                    • <strong>Sói phục kích</strong>: Xuất hiện nếu bé đi hết sạch bước khi chưa tới nhà hoặc trạm nghỉ.<br />
                    • <strong>Sói tuần tra</strong>: Đi tới lui theo vạch đường riêng mỗi lượt bé bước. Ô màu đỏ ngay trước mặt sói là <strong>vùng nguy hiểm</strong> — đừng bước vào trừ khi có <strong>bụi cỏ</strong> che chắn!
                  </p>
                </div>
              </div>
              <p className="rounded-xl border border-[#3B251B]/10 bg-[#FBF4E7] px-4 py-3 text-xs leading-relaxed text-[#6A4A35]">
                Mẹo nhỏ: Gặp sói tuần tra hãy canh nhịp bước hoặc ẩn thân vào <strong>bụi cỏ</strong> gần nhất. Khi sói đi qua, đường về nhà sẽ rộng mở!
              </p>
            </div>
          )}

          {tab === 'modes' && (
            <div className="space-y-3">
              <div className="rounded-xl border-2 border-[#3B251B]/20 bg-[#FBF4E7] p-4">
                <div className="flex items-center gap-2">
                  <Compass className="h-5 w-5 text-[#C85E54]" />
                  <h3 className="font-display text-base font-bold">Chế độ thường</h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5C402C]">
                  Hành trình vượt từng Map tăng dần độ khó, luân phiên 4 kiểu địa hình:
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs font-semibold text-[#3B251B]">
                  <div className="rounded-lg border border-[#3B251B]/10 bg-white px-3 py-2">
                    Sông 2 cầu
                  </div>
                  <div className="rounded-lg border border-[#3B251B]/10 bg-white px-3 py-2">
                    Mê cung núi
                  </div>
                  <div className="rounded-lg border border-[#3B251B]/10 bg-white px-3 py-2">
                    Đảo 3 cầu
                  </div>
                  <div className="rounded-lg border border-[#3B251B]/10 bg-white px-3 py-2">
                    Rừng 3 ngả
                  </div>
                </div>
              </div>

              <div className="rounded-xl border-2 border-[#C85E54]/25 bg-[#FFF6F0] p-4">
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-[#B84A24]" />
                  <h3 className="font-display text-base font-bold text-[#9A3B1B]">
                    Chế độ nhanh · Sói bao vây
                  </h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5C402C]">
                  2–3 con sói săn đuổi sẽ tự tiến gần bé sau mỗi vài giây trên cùng bản đồ.
                </p>
                <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#5C402C]">
                  <li>• Vào <strong>trạm nghỉ</strong>: toàn bộ sói đứng yên.</li>
                  <li>• Núp <strong>bụi cỏ</strong>: sói mất dấu và đi lang thang gần bé.</li>
                  <li>• <strong>Ngụy trang [4]</strong>: tự tạo bụi cây tạm thời tại chỗ (di chuyển sẽ mất).</li>
                  <li>• <strong>Thịt heo [5]</strong>: dụ sói tập trung ăn — con đầu tiên chạm vào sẽ biến mất cùng miếng thịt.</li>
                  <li>• <strong>Ba đến đón [2]</strong>: tạo vùng an toàn bán kính 2 ô xung quanh ba, sói không thể vào.</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
