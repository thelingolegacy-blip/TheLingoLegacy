terraform {
  required_version = ">= 1.6.0"

  required_providers {
    digitalocean = {
      source  = "digitalocean/digitalocean"
      version = "~> 2.0"
    }
  }
}

provider "digitalocean" {
  # Set DIGITALOCEAN_TOKEN in the execution environment.
  # Never store the token in this file or a committed .tfvars file.
}
