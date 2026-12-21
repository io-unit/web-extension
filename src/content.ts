import { ServerRequest, ServerResponse } from '@_unit/unit/API'
import { makeUnitRemoteRef } from '@_unit/unit/client/makeUnitRemoteRef'
import { webBoot } from '@_unit/unit/client/platform/web/boot'
import { fromBundle } from '@_unit/unit/spec/fromBundle'
import _specs from '@_unit/unit/system/_specs'
import { UCGJEE } from '@_unit/unit/types/interface/UCGJEE'

async function main() {
  const root = document.createElement('div') as HTMLDivElement

  root.style.display = 'none'

  window.document.body.appendChild(root)

  const { tabId, frameId, bundle } = await chrome.runtime.sendMessage({
    type: 'START',
    data: {},
  })

  const [system, unlisten] = webBoot(window, root, {})

  const Graph = fromBundle(bundle, _specs, {})

  const graph = new Graph(system)

  graph.addListener('edit', async () => {
    const bundle = graph.getBundleSpec()

    await chrome.runtime.sendMessage({
      tabId,
      frameId,
      type: 'SAVE',
      data: { bundle },
    })
  })

  const ref = makeUnitRemoteRef(graph, UCGJEE, async (data) => {
    await chrome.runtime.sendMessage({ tabId, frameId, type: 'MESSAGE', data })
  })

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    ref.exec(message)
  })

  system.intercept(
    {
      urls: ['unit://'],
    },
    async (req: ServerRequest) => {
      const body = await new Response(req.body).text()

      const code = body

      const response = await chrome.runtime.sendMessage({
        tabId,
        frameId,
        type: 'EXEC',
        data: { code },
      })

      if (!response?.ok) {
        throw new Error(response?.error ?? 'Execution failed')
      }

      const result = response.result

      const res: ServerResponse = {
        status: 200,
        headers: {},
        body: result,
        ok: true,
        statusText: 'OK',
        type: 'default',
        url: req.url,
        redirected: false,
        bodyUsed: false,
      }

      return res
    }
  )

  graph.play()
}

void main()
