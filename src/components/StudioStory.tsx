import {ProductImage} from './ProductImage';

export function StudioStory() {
  return (
    <section id="studio" aria-label="About our studio" className="bg-paper scroll-mt-16">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Editorial Media Pair */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4 items-stretch">
            <ProductImage
              src="/src/assets/images/products/olive_water_pitcher.jpg"
              alt="Reduction-fired olive ash stoneware pitcher photographed in studio daylight"
              className="aspect-square w-full h-full"
            />
            <ProductImage
              src="/src/assets/images/products/washed_flax_tablecloth.jpg"
              alt="Folded heavy washed Belgian flax tablecloth showing organic weave texture"
              className="aspect-square w-full h-full"
            />
          </div>

          {/* Craft Notes */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <p className="font-serif text-sm text-ink-muted">
                Studio Notes · Crafted in small editions
              </p>
              <h2 className="font-display font-bold text-ink text-[clamp(2.2rem,4vw,3.4rem)] leading-[0.95] tracking-[-0.01em] max-w-[14ch]">
                Four workshops under one timber roof.
              </h2>
              <p className="font-serif text-[16px] leading-[1.7] text-ink-muted max-w-[58ch]">
                Every Alder &amp; Clay piece starts with a raw regional material chosen to show
                wear warmly over decades: speckled Oregon stoneware, raw apiary beeswax, long-line
                European flax, and acid-free cotton rag. We produce in modest numbered runs so
                nothing sits warehoused and every table piece carries the mark of the hand that
                finished it.
              </p>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 border-t border-line pt-6">
              <div>
                <dt className="font-display text-lg font-semibold tracking-[0.02em] text-ink">
                  01. The Kiln
                </dt>
                <dd className="font-serif text-[14px] leading-[1.55] text-ink-muted mt-1">
                  Cone 10 reduction stoneware fired once a fortnight using lead-free house ash
                  glazes.
                </dd>
              </div>
              <div>
                <dt className="font-display text-lg font-semibold tracking-[0.02em] text-ink">
                  02. The Pour
                </dt>
                <dd className="font-serif text-[14px] leading-[1.55] text-ink-muted mt-1">
                  Unbleached cotton wicks, filtered apiary beeswax, and botanical wood distillates.
                </dd>
              </div>
              <div>
                <dt className="font-display text-lg font-semibold tracking-[0.02em] text-ink">
                  03. The Loom
                </dt>
                <dd className="font-serif text-[14px] leading-[1.55] text-ink-muted mt-1">
                  Heavyweight garment-washed flax cut to drape smoothly with minimal pressing.
                </dd>
              </div>
              <div>
                <dt className="font-display text-lg font-semibold tracking-[0.02em] text-ink">
                  04. The Press
                </dt>
                <dd className="font-serif text-[14px] leading-[1.55] text-ink-muted mt-1">
                  Exposed-stitch journals and soy-inked cotton paper goods bound strictly by hand.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
