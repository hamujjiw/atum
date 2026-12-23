import { useParams } from 'react-router'
import { isBukuJftId } from '@/domain/bukuJft'
import { ListenBookScreen } from './ListenBookScreen'
import { ListenJftScreen } from './ListenJftScreen'

/** `/dengar/:id` dari kode QR di buku: `jft-NN` membuka bab Buku JFT, selain itu Buku Paw. */
export function ListenRoute() {
  const { pawId } = useParams()
  return isBukuJftId(pawId) ? <ListenJftScreen key={pawId} /> : <ListenBookScreen />
}
