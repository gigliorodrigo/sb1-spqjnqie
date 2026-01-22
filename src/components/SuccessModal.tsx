import { Modal } from './Modal';
import { CheckCircle, Phone } from 'lucide-react';
import { Button } from './Button';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'pedido' | 'chamada';
  message?: string;
}

export function SuccessModal({ isOpen, onClose, type, message }: SuccessModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="">
      <div className="text-center py-8">
        <div className="mb-6 flex justify-center">
          {type === 'pedido' ? (
            <div className="relative">
              <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-75"></div>
              <CheckCircle size={80} className="text-green-500 relative" />
            </div>
          ) : (
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-75"></div>
              <Phone size={80} className="text-blue-500 relative" />
            </div>
          )}
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {type === 'pedido' ? 'Pedido Realizado!' : 'Atendente Chamado!'}
        </h2>

        <p className="text-gray-600 text-lg mb-8">
          {message || (type === 'pedido'
            ? 'O atendente levará o jogo em breve. Pagamento é feito na entrega (PIX ou cartão).'
            : 'Um atendente está a caminho da sua mesa. Aguarde um momento.'
          )}
        </p>

        <Button onClick={onClose} className="px-8 py-3">
          Entendi
        </Button>
      </div>
    </Modal>
  );
}
