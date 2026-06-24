import QRCode from "qrcode";

export class QRCodeService {
  static async generateQR(url: string): Promise<Buffer> {
    const buffer = await QRCode.toBuffer(url, {
      type: "png",
      width: 300,
      margin: 2,
    });
    return buffer;
  }
}
