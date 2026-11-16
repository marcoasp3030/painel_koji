/** PED-EXC: botão e confirmação para excluir pedido (sistema / iFood / 99Food). */
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PapelAcesso } from "@/lib/acesso/papeis";
import {
  excluirPedidoFood99,
  excluirPedidoIfood,
  excluirPedidoSistema,
} from "@/lib/gateway-pedido-excluir.functions";
import {
  avisoExcluirPedido,
  podeExcluirPedido,
  problemaMotivoExclusao,
  type OrigemExclusaoPedido,
} from "@/lib/pedido-excluir";

export function BotaoExcluirPedido({
  papel,
  empresa,
  origem,
  id,
  onExcluido,
  disabled,
}: {
  papel: PapelAcesso | null | undefined;
  empresa: string | null | undefined;
  origem: OrigemExclusaoPedido;
  /** Número do pedido (sistema) ou order_id (iFood / 99Food). */
  id: string;
  onExcluido: () => void;
  disabled?: boolean;
}) {
  const [aberto, setAberto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [erroCampo, setErroCampo] = useState<string | null>(null);

  const fnSistema = useServerFn(excluirPedidoSistema);
  const fnIfood = useServerFn(excluirPedidoIfood);
  const fnFood99 = useServerFn(excluirPedidoFood99);

  const exclusao = useMutation({
    mutationFn: async () => {
      const problema = problemaMotivoExclusao(motivo);
      if (problema) {
        setErroCampo(problema);
        throw new Error(problema);
      }
      setErroCampo(null);
      if (origem === "sistema") {
        return fnSistema({ data: { empresa, numero: id, motivo } });
      }
      if (origem === "ifood") {
        return fnIfood({ data: { empresa, order_id: id, motivo } });
      }
      return fnFood99({ data: { empresa, order_id: id, motivo } });
    },
    onSuccess: () => {
      toast.success("Pedido excluído.");
      setAberto(false);
      setMotivo("");
      onExcluido();
    },
    onError: (e: Error) => {
      if (!problemaMotivoExclusao(motivo)) toast.error(e.message);
    },
  });

  if (!podeExcluirPedido(papel)) return null;

  return (
    <AlertDialog
      open={aberto}
      onOpenChange={(a) => {
        if (exclusao.isPending) return;
        setAberto(a);
        if (!a) {
          setMotivo("");
          setErroCampo(null);
        }
      }}
    >
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-destructive hover:text-destructive"
          disabled={disabled || exclusao.isPending}
          aria-label="Excluir pedido"
        >
          <Trash2 className="size-4" aria-hidden /> Excluir pedido
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir este pedido?</AlertDialogTitle>
          <AlertDialogDescription>{avisoExcluirPedido(origem)}</AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-2">
          <Label htmlFor="ped-exc-motivo">Motivo</Label>
          <Input
            id="ped-exc-motivo"
            value={motivo}
            maxLength={300}
            autoComplete="off"
            disabled={exclusao.isPending}
            aria-invalid={Boolean(erroCampo)}
            aria-describedby={erroCampo ? "ped-exc-motivo-erro" : undefined}
            onChange={(e) => {
              setMotivo(e.target.value);
              setErroCampo(null);
            }}
          />
          {erroCampo ? (
            <p id="ped-exc-motivo-erro" role="alert" className="text-xs text-destructive">
              {erroCampo}
            </p>
          ) : null}
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={exclusao.isPending}>Cancelar</AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={exclusao.isPending}
            onClick={() => exclusao.mutate()}
          >
            {exclusao.isPending ? "Excluindo…" : "Excluir pedido"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
