/** Our own drawing for the home page: things people sell here, standing on the banner's floor. */
export function RoomScene() {
  return (
    <svg className="room" viewBox="0 0 680 250" aria-hidden>
      {/* Lamp and its light */}
      <path d="M30 62h64l28 188H2z" fill="#ffd65c" opacity=".16" />
      <path d="M60 60h4v184h-4z" fill="#eef4f0" />
      <rect x="38" y="243" width="48" height="7" rx="3.5" fill="#eef4f0" />
      <path d="M42 14h40l16 48H26z" fill="#ffd65c" />

      {/* Sofa */}
      <path d="M142 236h8v14h-8zM352 236h8v14h-8z" fill="#c98f55" />
      <rect x="138" y="130" width="226" height="92" rx="16" fill="#8fc0a3" />
      <path d="M250 142h2v46h-2z" fill="#6aa583" />
      <rect x="146" y="182" width="104" height="34" rx="9" fill="#b9dac7" />
      <rect x="252" y="182" width="104" height="34" rx="9" fill="#b9dac7" />
      <rect x="138" y="212" width="226" height="26" rx="6" fill="#8fc0a3" />
      <rect x="120" y="162" width="34" height="76" rx="13" fill="#a5cfb6" />
      <rect x="348" y="162" width="34" height="76" rx="13" fill="#a5cfb6" />
      <rect
        x="166"
        y="144"
        width="42"
        height="42"
        rx="8"
        fill="#ffd65c"
        transform="rotate(-9 187 165)"
      />
      <rect
        x="300"
        y="146"
        width="40"
        height="40"
        rx="8"
        fill="#fff"
        transform="rotate(8 320 166)"
      />

      {/* Side table and plant */}
      <path d="M416 190h7l-7 60h-6zM465 190h7l6 60h-6z" fill="#a8733f" />
      <rect x="398" y="182" width="92" height="10" rx="5" fill="#c98f55" />
      <g fill="#8fc0a3">
        <path d="M444 152c-6-24-4-46 2-60 7 14 9 36 2 60z" />
        <path d="M442 154c-18-10-28-26-30-44 16 6 29 22 33 42z" />
        <path d="M448 154c18-10 28-26 30-44-16 6-29 22-33 42z" fill="#b9dac7" />
      </g>
      <path d="M426 150h38l-5 32h-28z" fill="#fff" />

      {/* Washing machine */}
      <path d="M514 244h12v6h-12zM576 244h12v6h-12z" fill="#0d2f1d" />
      <rect x="506" y="148" width="90" height="98" rx="8" fill="#eef4f0" />
      <path d="M506 170h90v2h-90z" fill="#b9cfc2" />
      <rect x="515" y="156" width="26" height="8" rx="3" fill="#b9cfc2" />
      <circle cx="580" cy="160" r="5" fill="#17663a" />
      <circle cx="551" cy="208" r="29" fill="#b9cfc2" />
      <circle cx="551" cy="208" r="22" fill="#0d2f1d" />
      <path d="M530 212c8-7 14 5 22 0s13-4 20-1a22 22 0 0 1-42 1z" fill="#6aa583" />

      {/* Fridge */}
      <path d="M612 244h12v6h-12zM656 244h12v6h-12z" fill="#0d2f1d" />
      <rect x="604" y="42" width="72" height="204" rx="8" fill="#fff" />
      <path d="M604 112h72v3h-72z" fill="#b9cfc2" />
      <path d="M613 78h5v26h-5zM613 124h5v44h-5z" fill="#6aa583" />
      <rect x="642" y="62" width="18" height="18" rx="2" fill="#ffd65c" />
    </svg>
  );
}
