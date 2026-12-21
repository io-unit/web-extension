import { render } from '@_unit/unit/client/platform/web/render'

import { AsyncWorker } from '@_unit/unit/AsyncWorker'
import { DataEvent } from '@_unit/unit/events/DataEvent'
import { ErrorEvent_ } from '@_unit/unit/events/ErrorEvent'
import { RemoteClient } from '@_unit/unit/RemoteClient'
import { BundleSpec } from '@_unit/unit/types/BundleSpec'
import { Port } from '@_unit/unit/types/global/Port'
import { $Graph } from '@_unit/unit/types/interface/async/$Graph'
import { UCGEE } from '@_unit/unit/types/interface/UCGEE'
import { $wrap } from '@_unit/unit/wrap'
import bundle from './popup.json'

const [system, graph, unlisten] = render(bundle as BundleSpec, {})

const background = chrome.runtime.connect({ name: 'popup' })

background.onMessage.addListener((message) => {
  console.log(message)

  port.onmessage(message)

  return true
})

const port: Port = {
  async send(message: any): Promise<any> {
    background.postMessage(message)
  },
  onmessage(event: DataEvent): any {},
  onerror(event: ErrorEvent_): any {},
}

const client = new RemoteClient(system, port)

const remote = client.port()

const __ = UCGEE

const $graph_ = AsyncWorker(remote, __)

const $graph = $wrap<$Graph>(system, $graph_, __)

graph.push('graph', $graph)

window.addEventListener(
  'keydown',
  (event) => {
    if (event.key !== 'Escape') {
      return
    }

    const target = event.composedPath()[0]
    const isInputFocused =
      target instanceof HTMLElement &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)

    if (isInputFocused) {
      event.preventDefault()
    }
  },
  true
)
