import QRCode from "qrcode";

export const buildQrImageUrl = async (otpauthUrl: string) => {
  return QRCode.toDataURL(otpauthUrl, {
    width: 144,
    margin: 1,
  });
};

