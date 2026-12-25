import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "What the official notices ask for, and how to get there",
  intro: "We read these numbers in the notices themselves on 25 December 2026. Each one is linked, so you can check it before you upload.",
  sections: [
    {
      heading: "Photo and signature size, form by form",
      paragraphs: [
        "Every form here wants a JPG. Where a notice gives no pixels, only the KB limits are checked against it, and the pixel size in the tool is our suggestion.",
      ],
      table: {
        headers: ["Form", "Photo", "Signature", "Official notice"],
        rows: [
          ["IBPS and bank jobs", "200 × 230 pixels, 20 to 50 KB", "140 × 60 pixels, 10 to 20 KB", "[IBPS guidelines](https://ibpsreg.ibps.in/ongcjul26/uploads/loadpdf.php?file=k7m5p+fQ15e3yNLWy97RnJ+V2sm0cN7Yk6ed13A%3D&t=1LHArOLA2di0yczXwNDa083LmNWypw%3D%3D)"],
          ["SSC CGL and CHSL 2026", "Taken live while you apply", "About 6.0 × 2.0 cm, 10 to 20 KB", "[CGL](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2026.pdf), [CHSL](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_chsl_2026.pdf)"],
          ["UPSC", "20 to 200 KB, face at least 75% of it", "Three signatures, 350 to 500 pixels, 20 to 100 KB", "[UPSC instructions](https://upsconline.nic.in/caf/assets/PDF/instruction-photo-signature-upload-upsc.pdf)"],
          ["JEE Main 2027", "10 to 200 KB, face about 80% of it", "10 to 100 KB", "[Bulletin](https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf)"],
          ["NEET UG 2026", "10 to 200 KB", "10 to 100 KB", "[Bulletin](https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602231394640855.pdf)"],
          ["CUET UG 2026 and UGC-NET December 2026", "10 to 200 KB", "10 to 50 KB", "[CUET](https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf), [UGC-NET](https://cdnbbsr.s3waas.gov.in/s301eee509ee2f68dc6014898c309e86bf/uploads/2026/10/202610081852912625.pdf)"],
          ["PAN card, through Protean", "3.5 × 2.5 cm, up to 20 KB", "2 × 4.5 cm, up to 10 KB", "[Protean guidelines](https://tin.tin.proteantech.in/pan/form49Adsc.html)"],
        ],
        caption: "Each exam has its own notice and the rules can change. If your form says something else, follow your form.",
      },
    },
    {
      heading: "Bank forms also ask for a thumb print and a declaration",
      paragraphs: [
        "IBPS runs the forms for many banks and public companies, and its guidelines ask for four pictures, not two. The tool has all four.",
      ],
      bullets: [
        "Left thumb print: 240 × 240 pixels, 20 to 50 KB, black or blue ink on white paper.",
        "Written declaration: 800 × 400 pixels, 50 to 100 KB, in English, in your own handwriting and black ink.",
        "A signature or declaration written in capital letters is not accepted.",
      ],
    },
    {
      heading: "Why a small signature is turned away",
      paragraphs: [
        "At 140 × 60 pixels there is not much picture to store. Our test signature came to under 4 KB at the best JPG quality in Chrome, and bank forms want at least 10 KB. Enlarging it is no way out, because the pixels are fixed too.",
        "So the tool adds blank filler to the file, in a place that the JPG format keeps for comments. Programs skip it. The picture stays exactly the same, and the file is heavy enough for the form.",
      ],
    },
    {
      heading: "From a phone photo to clean ink",
      paragraphs: [
        "Paper photographed indoors comes out grey or yellow, and darker on one side. The tool measures how bright the paper is in every part of the picture and raises it to white, while the ink stays dark.",
        "On seven test pictures, between 93% and 100% of the paper became pure white. The photo from a dim room did worst and a clean scan did best.",
      ],
      callout: "Take the photo near a window, from straight above, and keep your own shadow off the paper. The sharp edge of a shadow can leave a thin line.",
    },
    {
      heading: "If the form still refuses the file",
      paragraphs: ["Check these before you start again."],
      bullets: [
        "The file name. UPSC wants the files to be called photo and signature, and this tool names them so. If you save twice, your browser may add a number, as in photo (1).jpg. Take it out before you upload.",
        "The size in KB. Some forms count 1,000 bytes as a KB and others 1,024. Files from this tool are inside the limits both ways.",
        "The file type. If the form wants a certificate or an identity card as a PDF, Image to PDF makes one from photos.",
        "Your face. IBPS and UPSC also take a live photo of you while you apply, so upload a recent picture that looks like you.",
      ],
    },
  ],
  faqs: [],
};
