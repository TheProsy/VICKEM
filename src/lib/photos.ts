export interface PhotoSource {
  fallback: string
  srcSet: string
  blur: string
}

const PHOTOS: Record<string, PhotoSource> = {
  "eggs-trays-stacked": {
    fallback: "/images/photos/eggs-trays-stacked-1080.webp",
    srcSet: "/images/photos/eggs-trays-stacked-480.webp 480w, /images/photos/eggs-trays-stacked-768.webp 768w, /images/photos/eggs-trays-stacked-1080.webp 1080w, /images/photos/eggs-trays-stacked-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRgQBAABXRUJQVlA4IPgAAACwBQCdASogABgAPwFor1GrJSQisBgIAWAgCWwAnTKEekvGXJPJXXRof6onN3d6oOa163U5fWAA/ob2C77WpXD8JXjPsLQbaeS9DWaCNCaLI5ZAj8c7iArtSRdnkc6QWEWm52LA/YW5gXgr6j1y4DZMsMGRqr83+Hy1eYpBXJmBE4RgDxrgl49R1C7uTTNo4tuiklmbH+ioEjN29vrTRizGGgNaAmPyN8w5QC0i52NmdKTFV9Gygqvo1Is0GJF5Pz1qyiqcpT+MjLMM/jL2aj6SP2RZaGG64ig8bx4HYN1dr1KSWqbIgG8AgrZgfVyX4jER4IRg0qQAAA==",
  },
  "eggs-trays-close": {
    fallback: "/images/photos/eggs-trays-close-1080.webp",
    srcSet: "/images/photos/eggs-trays-close-480.webp 480w, /images/photos/eggs-trays-close-768.webp 768w, /images/photos/eggs-trays-close-1080.webp 1080w, /images/photos/eggs-trays-close-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRggBAABXRUJQVlA4IPwAAADQBQCdASogABgAPwFoq06rJiOiMAgBYCAJagCdEf/qWN33ibTLwV7mNbO310Z7tjcJqYvLFVWgAPkr5YfuF1siPIsqU2G97duTne3U0M3yMRisCqkwqB3ait+HfroqZF+itC9Ntd/ZnzZlDC1n3CrYj/R5OtvTRAogLSmyqScgXQMV6NKdLpL3zVPDesA/12hb1U6ZX1P2hJMk6uXKe01jwYaV7yKUnTBRUoAmfFPL3qJnM/HKa3xiMm6aFSWYvmeyjGVS+6qM6FlNgTIUpP6+Pis3hc+MRReG1SOi7aja9dCoZMn36//jTSwMG++ROM0b3xRRw3E2wDZnYAA=",
  },
  "eggs-trays-detail": {
    fallback: "/images/photos/eggs-trays-detail-1080.webp",
    srcSet: "/images/photos/eggs-trays-detail-480.webp 480w, /images/photos/eggs-trays-detail-768.webp 768w, /images/photos/eggs-trays-detail-1080.webp 1080w, /images/photos/eggs-trays-detail-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRi4BAABXRUJQVlA4ICIBAADwBgCdASogABgAPwF0rVCrJyQisBgIAWAgCWwArC+xJA5brTAN5JBN2C78m3mxTGA5LBnDyfzqHBI1bH1BwxMAAP0k0RFLvLRDsXwAHpZk5n6OogFVFPpFEtsCZ6D1NBrzFQMyjogS19sF/LFIvhD488igyo9kXzfTiBMdKdE7ox0TMhvr0IhRMgEqvaTqBAwCj1/YucpM9iTUmWhLPXidol3uiPFjciBStp7j0jObGTmedot8JS1YaMileatYr2I2Y8Nqgu4Efu7tmeTfO9hxDps6p+SjEmoSX03E9tI1twwPL4A1RlIivKSdsg0qwJBdzQqKHY/gpFxykvdTeh1ae+M/rhnLqWAq3D8lz/whUd68Bf+n/Eo5r7Sum4BfRbIAAA==",
  },
  "layer-house-rows": {
    fallback: "/images/photos/layer-house-rows-1080.webp",
    srcSet: "/images/photos/layer-house-rows-480.webp 480w, /images/photos/layer-house-rows-768.webp 768w, /images/photos/layer-house-rows-1080.webp 1080w, /images/photos/layer-house-rows-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRv4AAABXRUJQVlA4IPIAAACwBQCdASogABgAPwFqrE8rJiQiMAgBYCAJYwC2zvAOWqi7c21k6FEc6SXUfBNcHYA34vfVrkAA/rxDHTcZjB1gGQWk4t23eYRc0xWi9emFcUgKlscPnqDufFl8WbbNwN/BJ+0ue012LOMcnhP91e1BoWGQMGn70tCmGc7oRyURUXA/7oolleEvbC8zBvIRjPa08AcHjJ/16LhtRP3RhiWxS9/CdiGf/ytWRGr6ZDV7wXjTVgK9yS/uRFkfxmvxQkLxKuHbO4ncA6P8yFuoUoilvHEBgxbUHQokleDPdamcF7R/ebBRe8OcsvFewELdYIcAAA==",
  },
  "hen-cage-close": {
    fallback: "/images/photos/hen-cage-close-1080.webp",
    srcSet: "/images/photos/hen-cage-close-480.webp 480w, /images/photos/hen-cage-close-768.webp 768w, /images/photos/hen-cage-close-1080.webp 1080w, /images/photos/hen-cage-close-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRngBAABXRUJQVlA4IGwBAADQBwCdASogACsAPv1irE6rJSQiNVgIAWAfiWQAuweoKwcy6q0HaHuvBj/cHm3pzSJU7OHweCBAn9cowb0a8NSV7pqP7mhgwAD+21trf5/s68l16XxnHK/kfzQmYMvM8x/cnBN2K7xH0mnmUQBebcZp2MIAPDGKoveykj5VnklX3ip2BBsZyQuddNZCD5wKkgobe/Jx6rVc2+bJ9OzYfgeFL+b3gY787MEfIIN62LYuo04+8WdU+35WlyiVcatyDUsivUvIiITHyQBC22HKXqe+qYW6ACnDa+G//YQYX5fGAgioMZ3HO7O5JEWINrvzXJLfFjFU0YaX9h9EcI/k1oC1rVyRYBVdSO4IWt+ghOMz0uxH6QLC5FP600EkIV+6oCDE59c9qphanJpMeUEi+ZFRRKCtgKs3nD92JikiN9tYaGgl8sVhQOyNDQv5w8tFYpbuMmrg1YKFkCgTicAvMXgnKo26ZqOWx4Cj7KAA",
  },
  "hen-portrait": {
    fallback: "/images/photos/hen-portrait-1080.webp",
    srcSet: "/images/photos/hen-portrait-480.webp 480w, /images/photos/hen-portrait-768.webp 768w, /images/photos/hen-portrait-1080.webp 1080w, /images/photos/hen-portrait-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRpYBAABXRUJQVlA4IIoBAACQCACdASogACsAPvlqrU6qpiSiMBVdUVAfCWgAt+uPfW1pX12ZR2791zFJHT5mDaWM9MJW52giN347ehxefZvWE1QDKikGhWuwxNoFEAD+4/0xK64G1Bdl7YFLdYBQBnqKAdaysk2Crisl98htTf6UwxvAtp0fevHqfgEYlAomtei/CsvmeE0mMDOXTsatjU1AnKkbdt8KqhU9l7iGpMOuXGh3RkyUUkA7UefRnmt5uAyCsKdNy+MTkT3/pOOYo+RC1Yov3iZp1JhOvGrGhsMubOPebBogfXFT7aqFapAYxn8qLJuyvd3B4w0d5q8tvifnYgnYpEXMF03qG+g5rrsLzUPqgpYBFVoF+N0fgHu6ixj5BKaoH7XZqKp3i6FB+Klc+8V9yBjLh3Jy87G84tRBTP8I1TLlaKGCwMpYMlu49WAgAuFmYTqr0o1Xsqr3H39ds28InT5RVsaLX0blITK+VVbP4Pz5GrrMSok5avnC7wk+8tUVp7LcEA6YtvdexXov223H0OOAIAAA",
  },
  "layer-house-aisle": {
    fallback: "/images/photos/layer-house-aisle-1080.webp",
    srcSet: "/images/photos/layer-house-aisle-480.webp 480w, /images/photos/layer-house-aisle-768.webp 768w, /images/photos/layer-house-aisle-1080.webp 1080w, /images/photos/layer-house-aisle-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRh4BAABXRUJQVlA4IBIBAACwBgCdASogACsAPwFusVKrJaSiqrgKAWAgCWUAvV23hP1Q4BwBbmvhyDAto6EGr6WJTcUkS+uUcLeuRV0SmAD++E0hEOSEooOK1LEDYOa6ErEAx0Xrt9dcrdvJpWXxryhqPW5gpM/3AjVjbSURaTdaFS5uq4K6EFmC+2SToWkpchiGj4Te0Y4h697hQEdVcEtQnwlrs7A62RtD5z1xyXv76qjEYmOnQszeiRLtlXacmHjlK32YeURG7iSAZJpPxJ/YDpOyoMrXzDtS1FuNo4NxdBZyFgJyvRpzi0vWWHMxOfDyRPD/mdCwhAYC0VZF9+VW53bHzm37WlQ5QDv2/tidABKINGVO18GVAofU4Tm/2AAA",
  },
  "layer-house-view": {
    fallback: "/images/photos/layer-house-view-1080.webp",
    srcSet: "/images/photos/layer-house-view-480.webp 480w, /images/photos/layer-house-view-768.webp 768w, /images/photos/layer-house-view-1080.webp 1080w, /images/photos/layer-house-view-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRhIBAABXRUJQVlA4IAYBAADwBgCdASogACsAPwFstVKrJaUiqrgKAWAgCWMAt0W5BWmDY1+JPVA+PJDz+thmPcCnLGKT++j6wAL5Wdo/gLgAAP7zQ6xqAMY5BZP4CjGI+qi3rMX4ugqBQTaUNEKE+Z6W8OCQdFgiNTjjlop2g2UA20J0LRPXJZCrARshX35UR6ApJvbk8DhScYf1iYLNrfxZ5x1hgPuzTPQVugyevRgAu960OC0GykKtVbJ30UDqCwfOm2ByRUcW6+qoCu/xudxUuPa8Tblb+H623cVYMMLbk3aMpd4THEIGoHjxIa6znIS2Y5EI5kPN+U/TvA+UdOolggt5hryhzNvS1BlgGrfquv4KgAAA",
  },
  "hen-closeup-red": {
    fallback: "/images/photos/hen-closeup-red-1080.webp",
    srcSet: "/images/photos/hen-closeup-red-480.webp 480w, /images/photos/hen-closeup-red-768.webp 768w, /images/photos/hen-closeup-red-1080.webp 1080w, /images/photos/hen-closeup-red-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRlIBAABXRUJQVlA4IEYBAADQBwCdASogACsAPvFmqE6ppaOiNVv4ATAeCWwAsR92yoBCvv0xOspUhrJtLdFz+VL+FJYLCuSZ5WU11Q7nYQwRtBvwpUveAAD3n1ym2wGfnPlK7Y+l7j+cgLPlPAavxU0ATp5ZwzhQSGwFUibJI8AlvBserNeK7BkOHmLSbiWgPaN2CgTBlHMMvz6RqzFOWYK70/rP753GSeFgBQi76ZeSXHUkYrpOmhQzF3mga6loolj2BFNQ9M0GhxHTHxHgr5KYfbAGwxh66ARB4YsKwDFtF7n2KzJR8Az9ID791RnoG/ZgTxMsLWQuOQMcrNJCTvjUeseVGK5f9x7YAmt124Y7i4iCsfJ55qNuJmELK7gvtpwsoFER0P8vMt7+6eslQjscjEjIB2VHjDPksgzQoEQIGECNV9/dNPR1lyF2QQfKXAymV4AAAA==",
  },
  "layer-house-line": {
    fallback: "/images/photos/layer-house-line-1080.webp",
    srcSet: "/images/photos/layer-house-line-480.webp 480w, /images/photos/layer-house-line-768.webp 768w, /images/photos/layer-house-line-1080.webp 1080w, /images/photos/layer-house-line-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRlQBAABXRUJQVlA4IEgBAABQCACdASogACsAPwFosFCrJaSisBVaqWAgCWIAnTMm6TTVTwoESZE4VYku4u1ufHqAlMr67Vdzx4SPbXZPNNUn4borDOkWfHJf4GAAywm8fmkMwg7tJPBwzY3Hv+PmNO7v1UIPpy0/BAadrxOa17dxUpzfLgbXkeFmRTn2K9Oacf7yeSTMl+Eh6qDpY1whNsxddKzYgNvv37q2RkJcTO68x2oSg7Fj3qAoWbcNMvN4Cx8H1OQFMLlRxWmtgBcDPXuCpr8UoDALtpcuJ1MieSRROk9ks/1z7MG3eC14SS02XsiIkzk+YCF6oXVuWhzwo4Hm5e/msLeJtQT6gVnV9AjgpcLgqeLv9RKenuvYvKfo74tROpF7pHUOqc+NFki414ufcj3HBNRDG1WBVo/rFPgokqBFXJIlJz/eoGCa/2IXLNNcKUOIv9AA",
  },
  "layer-house-lights": {
    fallback: "/images/photos/layer-house-lights-1080.webp",
    srcSet: "/images/photos/layer-house-lights-480.webp 480w, /images/photos/layer-house-lights-768.webp 768w, /images/photos/layer-house-lights-1080.webp 1080w, /images/photos/layer-house-lights-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRmgBAABXRUJQVlA4IFwBAACwBwCdASogACsAPwFqrFErJaQisBVaqWAgCWMAstOqmwuz48XOshcmubAXCyULf0LxvSqXzYz+P8AOv7We7lW2drDPeedAAP755gFFglcnIM2UClPv50VvHc8u/kF4TBwM8OL5bJXvFp7+3V0ym3bwjaBU4b0pJF32Dy3Pa5turCHx2Mb0zyBZwh0NUhf5bC6WswNz+siUZbneOiKTMpiO6PgkaHzt7d7TGkEKmQCiNEJLWOsKfS9eS6NaeDCApIXLen/qLz5QDzRJkyaAT6em60+pQ0d3aps69lSIkCfFSqT7+Pp+GcKGhSQtR6CKjPBWlVH68rljkDnpGkVvXijt3/yk0exJPpRqij5z/M3ihVzo+M0lq5ecTEhNC2ZJbbgfbJsZVoQEEJW2JIkJD6NNQns0H1Qcu/h83VbE/COdV57K3NjZWnHJLsuOTbSHSAgOaICcrvEkIwyAAAA=",
  },
  "layer-house-lamps": {
    fallback: "/images/photos/layer-house-lamps-1080.webp",
    srcSet: "/images/photos/layer-house-lamps-480.webp 480w, /images/photos/layer-house-lamps-768.webp 768w, /images/photos/layer-house-lamps-1080.webp 1080w, /images/photos/layer-house-lamps-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRmIBAABXRUJQVlA4IFYBAACwBwCdASogACsAPwFwr1ErJiQiqrgMAWAgCWMAwzryNVmMSNOKZ3K77qpuTSYC6jogQKlSZ/u19xfbuMdh+HyYQPzAKfdAAP75HBvk0xvBdJBw2qzKq7pO4mNcQG7VLIuoTeniYKoKp9fqBehyWrjaqR8YdIha0Nx1G+8uxNjWmJ49g5EsfHG4WWQDzQ2/VmlffWfsacUDA8qYjv0rVl/fkhNa7AiXnvwOybv7Nj8IKJP51LRe9BnHkHUcYim+A2MIcOV1021DNv/j3OcnXRZmdct9c2L2KlpPQHBnwiG1+oeHW0pMV/AtbU7s3LBA3tmhiLRGwZZyDKeR3VRhAMBP0UxPexevUD4twzY5rPee3sh2SH4puCXS+HuzTI7f5ddf6NPy4rvULKGAyT9GyoXWZe6w8Vi1azVB6lq+20Frw0chaTpCjC+rdv6imiGgm0dh5ZgAAAA=",
  },
  "layer-house-long": {
    fallback: "/images/photos/layer-house-long-1080.webp",
    srcSet: "/images/photos/layer-house-long-480.webp 480w, /images/photos/layer-house-long-768.webp 768w, /images/photos/layer-house-long-1080.webp 1080w, /images/photos/layer-house-long-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRkIBAABXRUJQVlA4IDYBAACwBwCdASogACsAPwFur1ArJiQipW5hYCAJQBjBXl64MjtAeXg+ymbtCpV+gwsVG5/QjOsxdbh60msDHiyxzkOh6xsn/CUAAP7y1K2hqbIWSU4KuXxSPsJF2QdP2IRL3K+KGsmprbpCm9jkbY3ehUVTKsNY2LPSYv6q4p/uWladwpyMlliwxAoaLswlsdQGB6AmUYj8DwtYaGHCrKpVuPSg/Xwt0PWVzVPXuHeSqnvw0aDNBC3P8MOsx65dXGTyfWTObZhRW6aEZMYE8+G9xkeZ+x43SV+jZXZ1+QJVT1ftxIcW9x8w1UttL76+6wfhUNuU5VmjML0cwyuuEXmmU/J3XnHuvdeTLJD+Anmn1Q2Rm2P+dtPzUNCQFjbJX1RbVFuavVX+vHlZr2huckRxvmF020nIRPAA",
  },
  "hens-feeding": {
    fallback: "/images/photos/hens-feeding-1080.webp",
    srcSet: "/images/photos/hens-feeding-480.webp 480w, /images/photos/hens-feeding-768.webp 768w, /images/photos/hens-feeding-1080.webp 1080w, /images/photos/hens-feeding-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRm4BAABXRUJQVlA4IGIBAABQCACdASogACsAPu1eok6ppSMiNVv8ATAdiWIAtO+oInhYFul/v+b75/pavS/cLf922Y/hFcH1rXriz7e2yq6FBD0K2npNB1W09aAA/uX5KUkp5bryD9HUGdcaNA+IPB+GzlztebMfto/oOmzEoyVvJmsH0BJjwi6XTAhYpyQ0jlkFORloYZ9YKvn8c5OYYcHkfQaOKpswws/BC+kA81tdlxBxwgrmpBgTTlUb28+bNZkNAWYxQeWEkNHmvt/2KeO6iaOqqCk+AdO39fXXRHkamautk1LsFp+K2U4k2JWYHTNEEyO0rxiyoJG8iu8MEPuCLFIhP4BKTSKgX8iQr2ByE/ahXjczJ4oVniQ/U0k0GkCIybZtimwMBVvlplQqhEmG2AzozmNnwDxJw3A7Z6JOTDlMRZeZnH0ivHOfYuNyiXBNU3aCfw+/Hh2oFrsx+6WP3mk2gnykhvDqVq9po68AAAA=",
  },
  "hens-trough": {
    fallback: "/images/photos/hens-trough-1080.webp",
    srcSet: "/images/photos/hens-trough-480.webp 480w, /images/photos/hens-trough-768.webp 768w, /images/photos/hens-trough-1080.webp 1080w, /images/photos/hens-trough-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRnIBAABXRUJQVlA4IGYBAADwCACdASogACsAPwFoqk6rJaOiMAgBYCAJZAC7M77pNM66tB2O1U/ikqMG3P7kKjzYp8z/rpFCqF5p5Qk2Mn9CFHntRZ1kVfGAUTr5fEMRAAD+8YEbph8fhOrTx+IR8Lt9N74UbRM2mvAG1ZjlqTeHNOKe612pkdHz48VkL8qHoEjJtmeMuAG/Pe/B7VDpxR/AJN8WxKwGTCu8abvxx6n5KjFTAzyKpzKfiqQkSNXJXTnFnibJQ0tpuapEUC1H6SSbosIHQEJ1B3+TSM8KDejiFS5Sd2xmsO84WIyRBFF9mT4sr36q3YsOgy4xWYZnsBYqPIB6QC1MRErjQmQAqC07e//2W17m0NnDi/qZQii52XXaeSxmWzwvlMezEhc0aLXAUyJ7oJ0BYkuWeBtI/TjHwCVN0bT8t8wLb1Xtm/vN0qC7AWmjxKUaUAgCE6hS44cma0C9Y/EL7khv4yXKjw1FYE9jgAAA",
  },
  "cages-row": {
    fallback: "/images/photos/cages-row-1080.webp",
    srcSet: "/images/photos/cages-row-480.webp 480w, /images/photos/cages-row-768.webp 768w, /images/photos/cages-row-1080.webp 1080w, /images/photos/cages-row-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRlIBAABXRUJQVlA4IEYBAAAwCACdASogACsAPvFmp06ppaOiNVv4ATAeCWIAtvs56QTRyo6ehXC7AbFqOX+xr/EOIrYk5Tqd68jkAeMb6t7D8xligLFET10MAAD+6SRi+URewToJPSon8my/jiGDrCZ+KIAeL4aKMaZNqJ0uqHfI3BfMCv6IBaku160yYYUMBvnYRO4xemu3BMEJIbqd2aFG5tplHEctLn1RW8VjwkwYsUDrcOmxLQ02AYMIiz00kvt3Cpu7qS7695QVEbo5UjP9DMhXmJc/ZKlnkEm6v4uRx8RUfLo5yeolSlMJisdqWHqbhCnQ330OKq2Uawl8pNDQNoB8xhNIUrVywzKWHgHDNbB/o9P1AoaB/1gR9c9vNmg7wyys4O2iu47UTZTHMAPyy2xLZL3Zu6bEaNc1/Ft3t+Cj4YN80MaPQ9p4TmC0oMkWyAAAAA==",
  },
  "cages-feed-line": {
    fallback: "/images/photos/cages-feed-line-1080.webp",
    srcSet: "/images/photos/cages-feed-line-480.webp 480w, /images/photos/cages-feed-line-768.webp 768w, /images/photos/cages-feed-line-1080.webp 1080w, /images/photos/cages-feed-line-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRjIBAABXRUJQVlA4ICYBAACQBwCdASogACsAPu1kok6ppaMiNVv8ATAdiUAWdmYPprLZ4nlb1CDLww2P1VDqpdEUhzzPA7CmTod3Aorgx3C+mhNq5EAA/toM5jFYbQ/Ue5O7QwLv0hxG2cbpIIOvguEHi3S9WLY2QXPtq87GxgreF2m5ookqFhvoSCn+2dNHKDOZ0krn8+D9VkpjtgwkfznsrGfeT77BHk2pRuo+vEWMs1X3xZLKDOK0eZnzqPyQjjAFccMkFOfxLjz9iY0oE6RSRWA4bjFaabSIrxvy4vOmzFLtjPWQKY1N82OrCPyshILyzVT+zqGNluw5VzkP1avaGNzMjOFPSVlrTCIz5N527QXeFBTdQCXTTQUBieq6XkUMGciq/0bWN9P7YuZt18tMz7plOAA=",
  },
  "hen-alert": {
    fallback: "/images/photos/hen-alert-1080.webp",
    srcSet: "/images/photos/hen-alert-480.webp 480w, /images/photos/hen-alert-768.webp 768w, /images/photos/hen-alert-1080.webp 1080w, /images/photos/hen-alert-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRl4BAABXRUJQVlA4IFIBAADwBwCdASogACsAPvFiqE6ppaQiMA1RMB4JZACdMzU9BGnXXZmhaHoADE4IR7lLyyjxYwAs7JaLAIdcPB2lFuV+a2UHdrrMoQAA/b4lXVstBOVpo3/p10NDr/zXGsTUUM2YSu+DlqLhoUA0TOYK63BDDMEysA77yKzniHeXJ0EsIvmAZbXNvLmo4vr5ryygo041pire7KlVOXdTlYQu/bjufhaNc2oGEdFQo4ZP0EFE+bomAjSeHyk2Wgzo+UrZ93+Ddeb2qhybD65mfFvcGq2rJ1HtDL3oY/5b71U07ZGJoZ54BfGtysr1gOaxzXZNAjFdE7rJ+2GG+iBl29PNIpOgfPkIJ5iMeQaqOnQ7hzgYpNqZ+ieSp8JhZ6bLPLYkJzpuueaIElz6htmlkThoErS3ui1EWhzivHmtTFOnCVbWKfyP/imBM4xSSF0yPb4qCpAAAA==",
  },
  "hens-row": {
    fallback: "/images/photos/hens-row-1080.webp",
    srcSet: "/images/photos/hens-row-480.webp 480w, /images/photos/hens-row-768.webp 768w, /images/photos/hens-row-1080.webp 1080w, /images/photos/hens-row-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRj4BAABXRUJQVlA4IDIBAADQBgCdASogACsAPu1qpU6ppqOiNVgMATAdiUAXFfUFYXaNxHxubRnzWgI57v+JrGDE86BRcHeXRP/TgvM76gwA/oVIQzBuZR2SaUZLG6Q6TUaZDuAxCn2YJg/3E7rQa3hy3ClGs3L/MNX1emHMLOEZiysY1R6Aoa3VYITCyHHIUIpd4kWogI6hNfz7bWQ6I04f1E9hE+3sV5aJt1n5dUxMxaaboth+s/abPAQgaiOttwQ+EOy5LAD/R7s3GmGBvx5P/XW3weN62q50y3V80+YEtwawR7p5FYUB9Q4kjQArd//AZyqQEQOYJdfrFcLGbOOkY0QAJtup3aNBcX0TlirlETazhZcc7dfFKgy3r5yuvJHQUfXiZSpYpa8bkMwWnjzBUyPs1c3ew5VDPFFgFnmyIAA=",
  },
  "white-birds-close": {
    fallback: "/images/photos/white-birds-close-1080.webp",
    srcSet: "/images/photos/white-birds-close-480.webp 480w, /images/photos/white-birds-close-768.webp 768w, /images/photos/white-birds-close-1080.webp 1080w, /images/photos/white-birds-close-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRsAAAABXRUJQVlA4ILQAAABQBQCdASogABgAPwFsr1CrJaQisBgIAWAgCWMAvz7wNbmFQM3ZUGo5eR678ek5UmzEagAA+97DTzeyi9vPyxVRWN8RBdkhRT26oAbclZR2RAYfDvbOZxyEtEXtMq0TdwZbZBwbvwt+U2XmFcxMlCnMW1dSV15hHtT9j9Vr6ZY5DAEMKZSMDUxAidjaGf6UROKgAAipkgBo+TmiZvFRSAGJTmdKFbJUIS+mXO4fagr8MEeAAAA=",
  },
  "white-birds-row": {
    fallback: "/images/photos/white-birds-row-1080.webp",
    srcSet: "/images/photos/white-birds-row-480.webp 480w, /images/photos/white-birds-row-768.webp 768w, /images/photos/white-birds-row-1080.webp 1080w, /images/photos/white-birds-row-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRrwAAABXRUJQVlA4ILAAAACwBACdASogABgAPwFqr1GrJaQisBgIAWAgCUAW9wYDfQTNNVu1UQYlkqRJ/PgAAP5H1iyWWKMoAV6djmE89AyOiE1QzeCCqa4DPkjI86JokUSP7CEahzLU3783vTYEo4pIY9w4X6mdSQHL9PX/SMzVGt73Ey3RAdyj+8UZV1kGC9qRsmPx0FLCMRktIr/hBPCE4Q8qQnIY9SenE9JXzu2wmmoMfod7nQuvtaMRKQAAAA==",
  },
  "white-birds-group": {
    fallback: "/images/photos/white-birds-group-1080.webp",
    srcSet: "/images/photos/white-birds-group-480.webp 480w, /images/photos/white-birds-group-768.webp 768w, /images/photos/white-birds-group-1080.webp 1080w, /images/photos/white-birds-group-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRswAAABXRUJQVlA4IMAAAABQBQCdASogABgAPwFqrE6rJiQiMAgBYCAJQBdgtpAgNAaUukN5ACYN+LWyxWqUyASR7wAA77dlBKrfVpWfMcMDLm9syWeuaGmtyCjRwEG09KF6HQaSCmE10jTJmUOmZhdYJvezf75fj9rAmz7kFEcbCYiGof4BdAd+KmOI0lez0QroquP8QFqeroQ82DNsTBMwBNLYMgN8tFkC2N6BQfxe8ezq8Gi34m6v7uNTb02N8rLHk3wHZQDCsBC8b7wAAAA=",
  },
}

export const PHOTO_SLUGS = Object.keys(PHOTOS) as Array<keyof typeof PHOTOS>

export function photoFor(src: string): PhotoSource {
  const name = src.replace(/^.*\//, "").replace(/\.(jpg|jpeg|png|webp)$/i, "")
  return PHOTOS[name] ?? PHOTOS["eggs-trays-stacked"] ?? Object.values(PHOTOS)[0]
}
