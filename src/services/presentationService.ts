import {PRESENTATION_SLIDES, type PresentationCardItem} from '../data/presentationSlides';

const TONE_HEX: Record<
  PresentationCardItem['tone'],
  {fill: string; border: string; title: string}
> = {
  lavender: {fill: 'F3EFFE', border: 'D7C9FC', title: '422E7A'},
  sky: {fill: 'EFF7FE', border: 'C5E0FA', title: '1E4A73'},
  mint: {fill: 'EAF8F1', border: 'BDE7D1', title: '1D5E43'},
  peach: {fill: 'FFF4E8', border: 'FCE2C4', title: '733C17'},
};

async function fetchImageAsDataUrl(src: string): Promise<string | null> {
  try {
    const res = await fetch(src);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(typeof reader.result === 'string' ? reader.result : null);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function downloadAppPresentationPptx(): Promise<void> {
  const {default: PptxGenJS} = await import('pptxgenjs');
  const pptx = new PptxGenJS();

  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'Consultoría Pedagógica Miguel Sevilla';
  pptx.company = 'Consultoría Miguel Sevilla';
  pptx.subject = 'Presentación de funcionalidades — Entrenamiento Élite Carrera Docente 2026–2027';
  pptx.title = 'Entrenamiento Élite Carrera Docente 2026–2027 | Funciones de la App';

  // Preload unique slide images cleanly
  const imageCache = new Map<string, string>();
  await Promise.all(
    PRESENTATION_SLIDES.map(async (sl) => {
      if (sl.image?.src && !imageCache.has(sl.image.src)) {
        const dataUrl = await fetchImageAsDataUrl(sl.image.src);
        if (dataUrl) {
          imageCache.set(sl.image.src, dataUrl);
        }
      }
    })
  );

  for (let idx = 0; idx < PRESENTATION_SLIDES.length; idx++) {
    const slideData = PRESENTATION_SLIDES[idx];
    const slide = pptx.addSlide();
    slide.background = {color: 'FAF7F4'};

    // Top accent bar
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 10,
      h: 0.12,
      fill: {color: '5D6FB3'},
      line: {color: '5D6FB3', width: 0},
    });

    // Header tag + Slide index
    slide.addText(slideData.tag.toUpperCase(), {
      x: 0.55,
      y: 0.28,
      w: 5.5,
      h: 0.28,
      fontFace: 'Calibri',
      fontSize: 10,
      bold: true,
      color: '5D6FB3',
    });

    slide.addText(`Diapositiva ${idx + 1} de ${PRESENTATION_SLIDES.length}`, {
      x: 7.4,
      y: 0.28,
      w: 2.05,
      h: 0.28,
      align: 'right',
      fontFace: 'Calibri',
      fontSize: 10,
      color: '6E778B',
    });

    // Main title & subtitle
    slide.addText(slideData.title, {
      x: 0.55,
      y: 0.56,
      w: 8.9,
      h: 0.48,
      fontFace: 'Georgia',
      fontSize: 22,
      bold: true,
      color: '232A3B',
    });

    slide.addText(slideData.subtitle, {
      x: 0.55,
      y: 1.04,
      w: 8.9,
      h: 0.3,
      fontFace: 'Calibri',
      fontSize: 12,
      color: '465066',
    });

    // Summary line
    slide.addText(slideData.summary, {
      x: 0.55,
      y: 1.38,
      w: 8.9,
      h: 0.45,
      fontFace: 'Calibri',
      fontSize: 11,
      color: '3C465C',
    });

    const hasRightMedia = Boolean(slideData.image || slideData.table || slideData.chartPreview);
    const cardsAreaWidth = hasRightMedia ? 4.65 : 8.9;
    const isTwoCols = !hasRightMedia && slideData.cards.length >= 4;

    // Feature cards
    slideData.cards.forEach((card, cIdx) => {
      const palette = TONE_HEX[card.tone];
      let x = 0.55;
      let y = 1.95;
      let w = cardsAreaWidth;
      let h = 0.72;

      if (isTwoCols) {
        const col = cIdx % 2;
        const row = Math.floor(cIdx / 2);
        w = 4.32;
        h = 1.15;
        x = 0.55 + col * 4.56;
        y = 1.98 + row * 1.3;
      } else if (hasRightMedia) {
        const count = slideData.cards.length;
        if (count <= 2) {
          h = 1.25;
          y = 1.98 + cIdx * 1.4;
        } else {
          h = 0.68;
          y = 1.95 + cIdx * 0.76;
        }
      }

      slide.addShape(pptx.ShapeType.roundRect, {
        x,
        y,
        w,
        h,
        rectRadius: 0.06,
        fill: {color: palette.fill},
        line: {color: palette.border, width: 1},
      });

      slide.addText(card.title, {
        x: x + 0.14,
        y: y + 0.07,
        w: w - 0.28,
        h: 0.24,
        fontFace: 'Calibri',
        fontSize: 11,
        bold: true,
        color: palette.title,
      });

      slide.addText(card.detail, {
        x: x + 0.14,
        y: y + 0.3,
        w: w - 0.28,
        h: h - 0.35,
        fontFace: 'Calibri',
        fontSize: 10,
        color: '293040',
        valign: 'top',
      });
    });

    // Right column media: image, native PPT table, or native PPT chart
    if (slideData.image) {
      const dataUrl = imageCache.get(slideData.image.src);
      if (dataUrl) {
        slide.addImage({
          data: dataUrl,
          x: 5.45,
          y: 1.98,
          w: 4.0,
          h: 2.55,
          rounding: false,
        });
        slide.addText(slideData.image.caption, {
          x: 5.45,
          y: 4.58,
          w: 4.0,
          h: 0.32,
          fontFace: 'Calibri',
          fontSize: 9.5,
          italic: true,
          color: '5E687E',
        });
      }
    } else if (slideData.table) {
      const tableRows: Array<Array<{text: string; options?: Record<string, unknown>}>> = [
        slideData.table.headers.map((h) => ({
          text: h,
          options: {
            bold: true,
            color: '232A3B',
            fill: {color: 'F3EFE9'},
            fontSize: 9.5,
          },
        })),
        ...slideData.table.rows.map((r) =>
          r.map((cell, cellIdx) => ({
            text: cell,
            options: {
              bold: cellIdx === 0,
              color: '293040',
              fill: {color: 'FFFDFB'},
              fontSize: 9.5,
            },
          }))
        ),
      ];

      slide.addText(slideData.table.caption, {
        x: 5.4,
        y: 1.95,
        w: 4.05,
        h: 0.26,
        fontFace: 'Calibri',
        fontSize: 10.5,
        bold: true,
        color: '232A3B',
      });

      slide.addTable(tableRows, {
        x: 5.4,
        y: 2.25,
        w: 4.05,
        border: {type: 'solid', color: 'E6E0D8', pt: 1},
        fontFace: 'Calibri',
        margin: 0.06,
      });
    } else if (slideData.chartPreview) {
      slide.addChart(
        pptx.ChartType.bar,
        [
          {
            name: slideData.chartPreview.title,
            labels: slideData.chartPreview.labels,
            values: slideData.chartPreview.values,
          },
        ],
        {
          x: 5.4,
          y: 1.96,
          w: 4.05,
          h: 2.9,
          barDir: 'col',
          chartColors: ['7CB9E8', 'A78BFA', '74C69D', 'F2B279', '5D6FB3'],
          showLegend: false,
          showTitle: true,
          title: slideData.chartPreview.title,
          titleFontSize: 10,
          titleColor: '232A3B',
          showValue: true,
          dataLabelFontSize: 9,
          catAxisLabelFontSize: 8.5,
          valAxisLabelFontSize: 8.5,
        }
      );
    }

    // Bottom highlights footer bar
    if (slideData.highlights.length > 0) {
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.55,
        y: 4.98,
        w: 8.9,
        h: 0.42,
        rectRadius: 0.04,
        fill: {color: 'F2F5FD'},
        line: {color: 'D8E0F7', width: 1},
      });
      slide.addText(slideData.highlights.join('  ·  '), {
        x: 0.7,
        y: 5.04,
        w: 8.6,
        h: 0.3,
        fontFace: 'Calibri',
        fontSize: 9.5,
        color: '28336B',
      });
    }

    // Slide subtle footer
    slide.addText(
      'Entrenamiento Élite Carrera Docente 2026–2027 · Consultoría Pedagógica Miguel Sevilla',
      {
        x: 0.55,
        y: 5.42,
        w: 8.9,
        h: 0.18,
        fontFace: 'Calibri',
        fontSize: 8,
        color: '8E96A8',
      }
    );
  }

  const fileName = 'Presentacion_Entrenamiento_Docente_Miguel_Sevilla.pptx';
  await pptx.writeFile({fileName});
}
