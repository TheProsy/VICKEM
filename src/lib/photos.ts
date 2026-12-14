export interface PhotoSource {
  fallback: string
  srcSet: string
  blur: string
}

const PHOTOS: Record<string, PhotoSource> = {
  "eggs-basket": {
    fallback: "/images/photos/eggs-basket-1080.webp",
    srcSet: "/images/photos/eggs-basket-480.webp 480w, /images/photos/eggs-basket-768.webp 768w, /images/photos/eggs-basket-1080.webp 1080w, /images/photos/eggs-basket-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRoYBAABXRUJQVlA4IHoBAADwCACdASogADAAPt1ao06opSMiOrzIARAbiWgAtRuOgqBE7zYyysdjPlhHfydNhPrq/+m0ymka4tGgTUUIJdcXV+nQyd35Os2bh+jGw1DkAAD+o0YVOUhiVR3yDzcPsADVHuBu/iTuhDVzXR1kinpWPQkop52/ZuWbo9miShV57oVjGdcsbe0LWfmLSgnCcrG7VLpkGbFJUhurUCUTTRszudeaa/QI9eIhTx6ukGsA3XniLoGYC0GfTAhn6ioc1zi9nBWlb3W6daUFYUs3Xz39yzxTV4o43iB0gQnWvdyEz2bI2ttycPFzQ9w3N8lRE/+Q0faP48brAeLU+Ou1D23wZDYpETg1gIuL4ClpbL/iVEYQSM8mlRtip1stGQMLo/jlkOadcrotFQ6Gx5oNk2ZqEFebQw0T7DK+abEMf6mDZ+zuOGeLiYWdBRlruDAq5svbj7dDKz5CP9GJoyR4zGjNbZ0IRq65iUIgFIvsDb93UUB5g1jKsU52AAA=",
  },
  "eggs-close": {
    fallback: "/images/photos/eggs-close-1080.webp",
    srcSet: "/images/photos/eggs-close-480.webp 480w, /images/photos/eggs-close-768.webp 768w, /images/photos/eggs-close-1080.webp 1080w, /images/photos/eggs-close-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRhwBAABXRUJQVlA4IBABAACwBwCdASogADAAPu1mqE6ppaQiNVgMATAdiWUAwzSAVv5tHmYnT2TivHhTRfaIYJY8V1GS+JiNzw+3AzJTT6RgVZt0RxOAAP7l61zbrdr1OGBvl79QPcoeWcNFwod/yuzI6ma9FaQ+wJurNs8l3Ta1AH9wCRz+8qjSSePcQvQniayxEECOGzqX62WQq0gspJ9q5t7Xxh/0CrgPQ2mbfY3uESTV2AawW4kHweqWZkT17K+K49eHAvB1b9REBctIozMiG6BwlqHeXcHSkQc9CPI6ImwVeyM3g7NRsPsG7+Px9MiNVLouqtNov6kiuFuJ/1R1zUrHfRMdsVSPjfVUPQLemoiNW9mwgvsl1GtqEwAAAA==",
  },
  "eggs-top": {
    fallback: "/images/photos/eggs-top-1080.webp",
    srcSet: "/images/photos/eggs-top-480.webp 480w, /images/photos/eggs-top-768.webp 768w, /images/photos/eggs-top-1080.webp 1080w, /images/photos/eggs-top-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRlgBAABXRUJQVlA4IEwBAAAQCACdASogADAAPu1eqE6ppSQiNVv8ATAdiWQAt9j2e/8YAaYFUZVUQshJcrzPEoXEWYfD3/yssGUjMHj90AWz+sGRKF3OkugAAP71B/j6SnOenHwQq07sADjKmwv8i92uUgaZH7p07drSq1iyOJn+RrMgv9//ZR3jPOefEpgsNaxlxAjStnPp1l8IKJ+Y5Gm+SsuNx7kbUhr1nO01cGKI0XrEYIiVDUbL2qDpOTZUReph4uwTMiKY7V4FbqbMEMtNOd0o92lb+T2sr55c0lrabfhx9vTYfp+UpYz3ZKWgOhgvuusbGJ47/qECjv5orbKlXwSOn/OQcwUdkrULlKutUS2z3u/5odisZxctGsUr7G2c/hPom9K4g/c8MG6Cgn0K4tE8uQ5AeHO5FFH9zQ6keyiwKsM59DMQj3Ur5AQ1sc0yvg1q64LeYWAAAA==",
  },
  "eggs-tray": {
    fallback: "/images/photos/eggs-tray-1080.webp",
    srcSet: "/images/photos/eggs-tray-480.webp 480w, /images/photos/eggs-tray-768.webp 768w, /images/photos/eggs-tray-1080.webp 1080w, /images/photos/eggs-tray-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRuAAAABXRUJQVlA4INQAAADQBQCdASogABUAPwFyrFArJyQisBgIAWAgCWQAxN2oEgYR8DxA5COL5DgXhoXQgjDvDNypC82gAP7nQxZOX85XbrVvlXicjkfU8JYiQxJFME5BdJmJkfzuU5t0lJ3ME0uPL/ijK5fReKI2OJA6OQaPc+nIooQitRmJB3AatO2oGpJW9Ms8kNZk/+j7M4NlXngQaoVBHtWKQc/S6isVUh+GSxiCClRDZFMNCuYs34wI/9zpI34ka0YzaDHGS3aAgEFXTk016fIm2Tgd00/xIqeNaEAAAA==",
  },
  "feeding-grain": {
    fallback: "/images/photos/feeding-grain-1080.webp",
    srcSet: "/images/photos/feeding-grain-480.webp 480w, /images/photos/feeding-grain-768.webp 768w, /images/photos/feeding-grain-1080.webp 1080w, /images/photos/feeding-grain-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRuAAAABXRUJQVlA4INQAAADQBACdASogABUAPwFyr1CrJyQisBgIAWAgCWIAs4AwZGSZ9oJKY4Vssc34soBoWAD+6PIQ4y+PDmTwPXQIufmrq93ALa0lQDu7r0+F68LfZRn8GFQS3lbq+ZYQ6LM4zI3BOZKpoE7FOPmm+yIKci93CAixv+RaVWiy/MWPRWQPp+SPqMzn/cpiMAtgtQAP5W+liWqxm6PSdJGUdI8EVedB7vK2G7QiaXiloMTKYctbxNrU9vs/TFVYCFsxOmR9dckNci5F2Orwj8fVyMgrhvVcBzoYAA==",
  },
  "feeding": {
    fallback: "/images/photos/feeding-1080.webp",
    srcSet: "/images/photos/feeding-480.webp 480w, /images/photos/feeding-768.webp 768w, /images/photos/feeding-1080.webp 1080w, /images/photos/feeding-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRtoAAABXRUJQVlA4IM4AAAAQBQCdASogABUAPwFqrE6rJiQiMAgBYCAJQBWAA9GB6icUkwJyotBvGWdl4zZsO/gAAP7fdhp8DNr8o88ZgY2RBZipDQ8E+WhFkJNb8aTJOljv11/LTspZDVcRNg0niTHkafnT/OcZh95vRsDkGQF8N3qE5Di/Kvd8SoUr3qMTwL8ys7D80GwzQBm1nXy4tRN2q2T6cW5CJhcGvL/pyMbvVlDs1m9t31tlq/rhepWF9kk+tHlJT7QG9p2BM/BPZD7UU2rIeAyZFSiQsAAAAA==",
  },
  "flock": {
    fallback: "/images/photos/flock-1080.webp",
    srcSet: "/images/photos/flock-480.webp 480w, /images/photos/flock-768.webp 768w, /images/photos/flock-1080.webp 1080w, /images/photos/flock-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRuIAAABXRUJQVlA4INYAAACQBQCdASogABIAPwForE8rJaQiMAgBYCAJQBVMNQSoM1hIF5fw0QZdNoEZsND/Klkuip4IAAD7gvVpLDWuSnER8dCxH+f8J9sOqOHHF47MsdcI64o9Q+bNVIXipTdpORw5Y6p2K2Ct1EGb9fAoWC8UKHOR0zIn5IlIpVQdIDruUssJf/Sq3zhkVqV4n7uUngjk6efQDhhExSDHzHrZfQEza+fY3ty97OJ0QDQBBA0Y0MG2fBtfWX1nVLw5KG3QTFJP9uN3UQnGxAOPMnGnEubVH2/5NhAA",
  },
  "hen-close": {
    fallback: "/images/photos/hen-close-1080.webp",
    srcSet: "/images/photos/hen-close-480.webp 480w, /images/photos/hen-close-768.webp 768w, /images/photos/hen-close-1080.webp 1080w, /images/photos/hen-close-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRjABAABXRUJQVlA4ICQBAACQBwCdASogACsAPvloqE6qpiOiNVQMAVAfCWYAnTMchehD/xkaFTPJBBRBE6bRFidBGLATh4RmYnmFG8gqABBL7gvWMYAA/cFzcKicFAPjRRpTyWxbbYNI3rNGxCFGCrb/kHeo05JY7W12tU8OsK/WAKr63z+Q8GY6E3SwwtEAZyKju79CooYnqUDoPsfltAz9MznVSXv/0r/aPoEEQopVEeJXWGzOr0+TR9YokZOUmgv730C5AHg23LhyCbPOf25sflocywW5Wi5j3q+5p5fQZhPGpEaHAdnxHvhZF41G97EQDbLvbuoatOTDTKs6cbubvTjUXE5NBXHwoMOObPiX5IRXxDDzlKSC0vrIMazd6dkCkLA26yQDdS4WIhcUySjgBkAA",
  },
  "hero-hen": {
    fallback: "/images/photos/hero-hen-1080.webp",
    srcSet: "/images/photos/hero-hen-480.webp 480w, /images/photos/hero-hen-768.webp 768w, /images/photos/hero-hen-1080.webp 1080w, /images/photos/hero-hen-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRkQBAABXRUJQVlA4IDgBAABwBwCdASogAC4APwF4sVSrJyQjJWmZYCAJaADFC499U5ktmhER7i4i1yW75QZcgCp9mLjjpXN8XF/6EY10mfXFUhvIAAD+6iPpyZozmfKlDcjXTa3UGmzf13Y5iTQhAy1ceZJtgPWTN/xjODRUaibgyuESWl0VfTj70R0mrkE52aefBYJuBJ61Tni/B2tDLf4OpnBMrlYgqCCN0kjYLvLf1d3y3Zh2k/4/vY1jiNvP+Fz+2ZJaQgPp1un0pPqckxEWDZ1pl5iHMkeXvM8/S0oKo1XS9MzbVey1bPlJ16xHyTH/KZRj0oW/3nhlcxAkgcmF6afxr2v1RM5hFjL5HFW4XYhlXBxlMXUDQeBHgoGY8UjxWFaCk8Rrs9VIGN6FCjs3ceAsbi5UnaMf+FujjO4k1a7zi1ZbxAA=",
  },
  "house": {
    fallback: "/images/photos/house-1080.webp",
    srcSet: "/images/photos/house-480.webp 480w, /images/photos/house-768.webp 768w, /images/photos/house-1080.webp 1080w, /images/photos/house-1400.webp 1400w",
    blur: "data:image/webp;base64,UklGRt4AAABXRUJQVlA4INIAAABwBQCdASogABUAPwForE6rJaQiMAgBYCAJbACdMoAB14sdxgH95TWTEvEI7r4ZDsLpA/YAAP7ampKUkJopPSsjUV3y2mmdjv3f/JDvyzy3dP6Gr/woNo67CYgvsG2AiRmVDhODVAyyIBQbF0Rg/A3GzpMYzttSW1SGreuHOf2O9P9igZU/+Yt818Y+cggr4BD6D02VlzPQvl3v6F/u49CM3ULBtZischnaiVMG4osEiqKO4Fc0sc1I+9M+SX/fHAtl0JGU+YtP1++UmGCdaERkAAA=",
  },
}

export function photoFor(src: string): PhotoSource {
  const name = src.replace(/^.*\//, "").replace(/\.jpg$/, "")
  return PHOTOS[name] ?? PHOTOS["hero-hen"]
}
