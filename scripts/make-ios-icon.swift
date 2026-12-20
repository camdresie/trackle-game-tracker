import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

// Trackle app icon: a "T" built from five score tiles in the wordmark's colors, on black.
let size = 1024
let out = CommandLine.arguments[1]
let cs = CGColorSpace(name: CGColorSpace.sRGB)!
// noneSkipLast: opaque pixels, so the PNG has no alpha channel (App Store requirement)
let ctx = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8, bytesPerRow: 0,
                    space: cs, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
func rgb(_ hex: UInt32) -> CGColor {
    CGColor(colorSpace: cs, components: [CGFloat((hex >> 16) & 0xff) / 255, CGFloat((hex >> 8) & 0xff) / 255, CGFloat(hex & 0xff) / 255, 1])!
}
ctx.setFillColor(rgb(0x0A0A0B))
ctx.fill(CGRect(x: 0, y: 0, width: size, height: size))

let tile: CGFloat = 212, gap: CGFloat = 28, radius: CGFloat = 50
let span = tile * 3 + gap * 2
let origin = (CGFloat(size) - span) / 2
// (column, row from top, color)
let tiles: [(Int, Int, UInt32)] = [
    (0, 0, 0x1FAEB8), // teal
    (1, 0, 0xF2CF47), // yellow
    (2, 0, 0xF15A29), // red-orange
    (1, 1, 0x7C93C3), // blue
    (1, 2, 0xF09A24), // orange
]
for (col, row, color) in tiles {
    let x = origin + CGFloat(col) * (tile + gap)
    let yTop = origin + CGFloat(row) * (tile + gap)
    let rect = CGRect(x: x, y: CGFloat(size) - yTop - tile, width: tile, height: tile)
    ctx.addPath(CGPath(roundedRect: rect, cornerWidth: radius, cornerHeight: radius, transform: nil))
    ctx.setFillColor(rgb(color))
    ctx.fillPath()
}
let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: out) as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(dest, ctx.makeImage()!, nil)
CGImageDestinationFinalize(dest)
