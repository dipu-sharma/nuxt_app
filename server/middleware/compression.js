import { resolve, extname, sep } from 'path'
import { promises as fs } from 'fs'


// Simple MIME type mapping
const mimeTypes = {
	'.js': 'application/javascript',
	'.css': 'text/css',
	'.html': 'text/html',
	'.json': 'application/json',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.gif': 'image/gif',
	'.svg': 'image/svg+xml',
	'.ico': 'image/x-icon',
	'.webp': 'image/webp',
	'.woff': 'font/woff',
	'.woff2': 'font/woff2',
	'.ttf': 'font/ttf',
	'.eot': 'application/vnd.ms-fontobject',
	'.otf': 'font/otf',
}

const STATIC_EXTENSION_RE = /\.(js|css|json|html|png|jpg|jpeg|gif|svg|ico|webp|woff|woff2|ttf|eot|otf)$/

export default defineEventHandler(async (event) => {
	const res = event.node.res

	const acceptEncoding = getHeader(event, 'accept-encoding') || ''
	const url = event.path // normalized path, query already stripped

	// Only process requests for static assets that Nuxt builds, usually under /_nuxt/
	if (!(url.startsWith('/_nuxt/') || STATIC_EXTENSION_RE.test(url))) {
		return
	}

	const buildOutputPath = resolve(process.cwd(), '.output', 'public')
	const relative = url.substring(1).replace(/\\/g, '/')

	// Security: reject any path with parent traversal or empty segments to make
	// sure we never serve a file from outside the build output directory.
	if (relative.split('/').includes('..')) {
		return
	}

	const originalFilePath = resolve(buildOutputPath, relative)

	// Defense in depth: assert the resolved path is still inside the output dir.
	if (originalFilePath !== buildOutputPath && !originalFilePath.startsWith(buildOutputPath + sep)) {
		return
	}

	let compressedFilePath = ''
	let contentEncoding = ''
	let fileExtension = extname(url) || '.html' // Default to .html if no extension

	// Prefer Brotli if supported and .br file exists
	if (acceptEncoding.includes('br')) {
		try {
			await fs.access(originalFilePath + '.br') // Check if .br file exists
			compressedFilePath = originalFilePath + '.br'
			contentEncoding = 'br'
		} catch (e) {
			// .br file does not exist, fall back to gzip
		}
	}

	// Fallback to Gzip if Brotli not available/supported and .gz file exists
	if (!compressedFilePath && acceptEncoding.includes('gzip')) {
		try {
			await fs.access(originalFilePath + '.gz') // Check if .gz file exists
			compressedFilePath = originalFilePath + '.gz'
			contentEncoding = 'gzip'
		} catch (e) {
			// .gz file does not exist
		}
	}

	if (compressedFilePath) {
		try {
			const fileContent = await fs.readFile(compressedFilePath)
			res.setHeader('Content-Encoding', contentEncoding)
			res.setHeader('Content-Type', mimeTypes[fileExtension] || 'application/octet-stream')
			res.setHeader('Vary', 'Accept-Encoding') // Important for caching
			res.end(fileContent)
			return // Stop processing this event
		} catch (e) {
			// Error reading compressed file, let Nuxt handle the original file
			console.error(`Error serving compressed file ${compressedFilePath}:`, e)
		}
	}
})
