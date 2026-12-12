const PaymentTest = ({ className }: { className?: string }) => (
  <p className={`text-xs text-ui-fg-muted ${className ?? ""}`}>
    Réglez en espèces à la réception de votre colis. Aucun paiement n&apos;est demandé maintenant.
  </p>
)

export default PaymentTest
