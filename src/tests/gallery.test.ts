import { test } from "node:test"
import assert from "node:assert/strict"
import {
  GALLERY_TAG,
  galleryMediaFromResource,
  galleryMediaFromUpload,
  groupFromTags,
  groupTag,
  normaliseGalleryGroup,
  sanitiseCaption,
} from "../lib/gallery"

test("gallery groups map to stable tags", () => {
  assert.equal(GALLERY_TAG, "vickem-gallery")
  assert.equal(groupTag("Farm"), "group_farm")
  assert.equal(groupTag("Poultry"), "group_poultry")
  assert.equal(groupTag("Eggs"), "group_eggs")
  assert.equal(groupTag("Daily Activities"), "group_daily-activities")
  assert.equal(groupFromTags(["group_eggs", "vickem-gallery"]), "Eggs")
  assert.equal(groupFromTags(["vickem-gallery"]), "Farm")
  assert.equal(groupFromTags(undefined), "Farm")
})

test("gallery group validation only accepts known sections", () => {
  assert.equal(normaliseGalleryGroup("Poultry"), "Poultry")
  assert.equal(normaliseGalleryGroup("Daily Activities"), "Daily Activities")
  assert.equal(normaliseGalleryGroup("Feeding"), null)
  assert.equal(normaliseGalleryGroup(3), null)
})

test("captions are cleaned before they are stored in Cloudinary context", () => {
  assert.equal(sanitiseCaption("  Morning   collection  "), "Morning collection")
  assert.equal(sanitiseCaption("a|b=c\\d"), "a b c d")
  assert.equal(sanitiseCaption("x".repeat(200)).length, 120)
  assert.equal(sanitiseCaption(null), "")
})

test("image resources become gallery media with a thumbnail and caption", () => {
  const media = galleryMediaFromResource(
    {
      public_id: "vickem-gallery/hen",
      resource_type: "image",
      type: "upload",
      secure_url: "https://res.cloudinary.com/demo/image/upload/v1/vickem-gallery/hen.jpg",
      created_at: "2026-12-14T09:00:00Z",
      tags: ["vickem-gallery", "group_eggs"],
      context: { custom: { caption: "Fresh eggs" } },
    },
    "demo"
  )
  assert.ok(media)
  assert.equal(media.id, "vickem-gallery/hen")
  assert.equal(media.kind, "image")
  assert.equal(media.group, "Eggs")
  assert.equal(media.caption, "Fresh eggs")
  assert.equal(media.createdAt, "2026-12-14T09:00:00Z")
  assert.match(media.thumbUrl, /image\/upload\/c_fill,ar_4:3,w_900/)
  assert.match(media.url, /hen\.jpg$/)
})

test("video resources use a frame poster and keep the playable url", () => {
  const media = galleryMediaFromResource(
    {
      public_id: "vickem-gallery/feeding",
      resource_type: "video",
      type: "upload",
      secure_url: "https://res.cloudinary.com/demo/video/upload/v1/vickem-gallery/feeding.mp4",
      created_at: "2026-12-14T11:30:00Z",
      tags: ["vickem-gallery", "group_daily-activities"],
      context: { caption: "Feeding time" },
    },
    "demo"
  )
  assert.ok(media)
  assert.equal(media.kind, "video")
  assert.equal(media.group, "Daily Activities")
  assert.equal(media.caption, "Feeding time")
  assert.match(media.thumbUrl, /video\/upload\/c_fill,ar_4:3,w_900,so_0,q_auto/)
  assert.match(media.thumbUrl, /\.jpg$/)
  assert.match(media.url, /\.mp4$/)
})

test("invalid or non-upload resources are ignored", () => {
  assert.equal(galleryMediaFromResource(null, "demo"), null)
  assert.equal(galleryMediaFromResource({ resource_type: "image" }, "demo"), null)
  assert.equal(
    galleryMediaFromResource(
      { public_id: "x", resource_type: "raw", secure_url: "https://example.com/x" },
      "demo"
    ),
    null
  )
  assert.equal(
    galleryMediaFromResource(
      {
        public_id: "x",
        resource_type: "image",
        type: "fetch",
        secure_url: "https://example.com/x.jpg",
      },
      "demo"
    ),
    null
  )
})

test("fresh uploads carry the chosen section and caption immediately", () => {
  const media = galleryMediaFromUpload(
    {
      public_id: "vickem-gallery/new",
      resource_type: "image",
      type: "upload",
      secure_url: "https://res.cloudinary.com/demo/image/upload/v1/vickem-gallery/new.jpg",
      created_at: "2026-12-14T12:00:00Z",
      tags: ["vickem-gallery", "group_farm"],
    },
    "demo",
    "Poultry",
    "New arrivals"
  )
  assert.ok(media)
  assert.equal(media.group, "Poultry")
  assert.equal(media.caption, "New arrivals")
  assert.match(media.thumbUrl, /image\/upload/)
})
