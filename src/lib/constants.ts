const WHATSAPP_NUMBER = "351911102405";
export const EMAIL = "protopoacademy@gmail.com";
export const INSTAGRAM_HANDLE = "protopo_academy";
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;
export const LOCATION = "Campo da Caridade, Ourém";

const wa = (msg: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

export const WHATSAPP_NUMBER_EXPORT = WHATSAPP_NUMBER;
export const WHATSAPP_URL_GERAL = wa("Olá! Gostaria de esclarecer algumas dúvidas sobre os treinos individuais e em pequenos grupos da ProTopo Academy.");
export const WHATSAPP_URL_MARCAR = wa("Olá! Vi o site da ProTopo Academy e gostaria de marcar um treino individual ou em pequeno grupo.");
export const WHATSAPP_URL_DUVIDAS = wa("Olá! Tenho algumas dúvidas sobre os treinos personalizados da ProTopo Academy.");
export const WHATSAPP_URL_PLANOS = wa("Olá! Gostaria de receber mais informações sobre as sessões e packs de treinos da ProTopo Academy.");
export const WHATSAPP_URL_DIRETO = wa("Olá! Gostaria de marcar um treino na ProTopo Academy.");
export const EMAIL_URL_GERAL = `mailto:${EMAIL}?subject=Pedido%20de%20informa%C3%A7%C3%A3o&body=Ol%C3%A1%2C%20gostaria%20de%20saber%20mais%20sobre%20os%20treinos%20individuais%20e%20em%20pequenos%20grupos%20da%20ProTopo%20Academy.`;
export const EMAIL_URL_DADOS = `mailto:${EMAIL}?subject=Pedido%20relativo%20a%20dados%20pessoais`;
export const WHATSAPP_URL_FOOTCAMP_INFO = wa("Olá! Gostaria de receber mais informações sobre os Footcamps da ProTopo Academy.");
export const WHATSAPP_URL_PROXIMA_EDICAO = wa("Olá! Gostaria de receber informações sobre futuras edições dos Footcamps da ProTopo Academy.");
