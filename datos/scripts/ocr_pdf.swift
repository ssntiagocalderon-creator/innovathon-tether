// OCR de un PDF escaneado con PDFKit + Vision (macOS). Uso: swift ocr_pdf.swift archivo.pdf carpeta_salida
import AppKit
import PDFKit
import Vision

let args = CommandLine.arguments
guard args.count >= 3, let doc = PDFDocument(url: URL(fileURLWithPath: args[1])) else {
  print("uso: swift ocr_pdf.swift archivo.pdf carpeta"); exit(1)
}
let salida = URL(fileURLWithPath: args[2])
try? FileManager.default.createDirectory(at: salida, withIntermediateDirectories: true)

for i in 0..<doc.pageCount {
  guard let page = doc.page(at: i) else { continue }
  let caja = page.bounds(for: .mediaBox)
  let img = page.thumbnail(of: NSSize(width: caja.width * 3, height: caja.height * 3), for: .mediaBox)
  guard let tiff = img.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff), let cg = rep.cgImage else { continue }
  let pedido = VNRecognizeTextRequest()
  pedido.recognitionLevel = .accurate
  pedido.recognitionLanguages = ["es-ES"]
  pedido.usesLanguageCorrection = true
  try VNImageRequestHandler(cgImage: cg, options: [:]).perform([pedido])
  // Ordena por posición: de arriba abajo y de izquierda a derecha.
  let lineas = (pedido.results ?? []).sorted {
    abs($0.boundingBox.midY - $1.boundingBox.midY) > 0.006 ? $0.boundingBox.midY > $1.boundingBox.midY : $0.boundingBox.minX < $1.boundingBox.minX
  }.compactMap { obs -> String? in
    guard let t = obs.topCandidates(1).first?.string else { return nil }
    return String(format: "[x%.2f] ", obs.boundingBox.minX) + t
  }
  try lineas.joined(separator: "\n").write(to: salida.appendingPathComponent("p\(i + 1).txt"), atomically: true, encoding: .utf8)
  print("p\(i + 1): \(lineas.count) líneas")
}
