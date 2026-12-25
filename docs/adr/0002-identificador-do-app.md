# O identificador do app é `com.alvyntech.tralala`

App Store e Google Play identificam o app para sempre pelo `bundleIdentifier` e pelo `package`, e nenhum dos dois muda depois do primeiro envio. O projeto nasceu com `br.com.tralala.app`, que sugere um domínio `tralala.com.br` que não usamos. Antes de qualquer envio, trocamos para `com.alvyntech.tralala` nos dois sistemas, que segue o domínio da Alvyn Tech, onde já ficam o site e o e-mail de contato.

## Consequências

- Para o aparelho, é outro app. Uma instalação de desenvolvimento com o identificador antigo não atualiza para o novo nem passa os dados sozinha: guarde uma cópia `.tralala` no antigo e restaure no novo.
- Depois do primeiro envio, mudar o identificador significa publicar outro app e perder instalações, avaliações e atualizações.
