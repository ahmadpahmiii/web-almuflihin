import { ImageResponse } from "next/og";

export const alt =
  "Pondok Pesantren Al-Muflihin Cirebon · Pendidikan TMI 6 Tahun";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#133A2C",
        color: "#FAFAF9",
        padding: "56px 64px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid rgba(250, 250, 249, 0.22)",
          paddingBottom: "24px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "8px",
              backgroundColor: "#FAFAF9",
              color: "#133A2C",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            M
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span
              style={{
                fontSize: "18px",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "rgba(250, 250, 249, 0.78)",
              }}
            >
              Gebang Ilir · Cirebon
            </span>
            <span
              style={{
                fontSize: "16px",
                color: "rgba(250, 250, 249, 0.65)",
              }}
            >
              Sejak 2003 · Sistem TMI 6 Tahun
            </span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            borderRadius: "9999px",
            border: "1px solid rgba(250, 250, 249, 0.28)",
            padding: "8px 20px",
            fontSize: "16px",
            color: "#FAFAF9",
          }}
        >
          SMP/MTs · SMA/MA
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          maxWidth: "960px",
        }}
      >
        <div
          style={{
            fontSize: "64px",
            fontWeight: 600,
            lineHeight: 1.12,
            letterSpacing: "-0.02em",
            color: "#FAFAF9",
          }}
        >
          Pondok Pesantren Al-Muflihin Cirebon
        </div>
        <div
          style={{
            fontSize: "26px",
            lineHeight: 1.45,
            color: "rgba(250, 250, 249, 0.82)",
          }}
        >
          Mencetak generasi shalih, cerdas, dan berprestasi melalui pendidikan
          berasrama bermanhaj Darunnajah dan Gontor.
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid rgba(250, 250, 249, 0.22)",
          paddingTop: "24px",
          fontSize: "18px",
          color: "rgba(250, 250, 249, 0.78)",
        }}
      >
        <span>Profil · Pendidikan · Prestasi · Warta · Galeri · PSB</span>
        <span style={{ color: "#FAFAF9", fontWeight: 600 }}>
          Penerimaan Santri Baru
        </span>
      </div>
    </div>,
    { ...size },
  );
}
