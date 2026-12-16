import type { Resource } from "../../shared/domain/types";

export const resources: Resource[] = [
  { id: "resnet", name: "ResNet-50", kind: "model", architecture: "cnn" },
  { id: "vgg", name: "VGG-16", kind: "model", architecture: "cnn" },
  { id: "vit", name: "ViT-B/16", kind: "model", architecture: "transformer" },
  {
    id: "imagenet",
    name: "ImageNet demonstration subset",
    kind: "dataset",
    architecture: "any",
  },
  {
    id: "cifar",
    name: "CIFAR-10 demonstration subset",
    kind: "dataset",
    architecture: "any",
  },
  { id: "gradcam", name: "Grad-CAM", kind: "method", architecture: "cnn" },
  {
    id: "ig",
    name: "Integrated Gradients",
    kind: "method",
    architecture: "any",
  },
  { id: "lime", name: "LIME", kind: "method", architecture: "any" },
  { id: "occlusion", name: "Occlusion", kind: "method", architecture: "any" },
  { id: "deletion", name: "Deletion AUC", kind: "metric", architecture: "any" },
  {
    id: "insertion",
    name: "Insertion AUC",
    kind: "metric",
    architecture: "any",
  },
  { id: "infidelity", name: "Infidelity", kind: "metric", architecture: "any" },
];
