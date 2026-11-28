resource "digitalocean_vpc" "pilot" {
  name     = "${var.project_name}-vpc"
  region   = var.region
  ip_range = "10.42.0.0/20"
}

resource "digitalocean_ssh_key" "operator" {
  name       = "${var.project_name}-operator"
  public_key = var.ssh_public_key
}

resource "digitalocean_droplet" "pilot" {
  name       = "${var.project_name}-01"
  image      = "ubuntu-24-04-x64"
  region     = var.region
  size       = var.droplet_size
  vpc_uuid   = digitalocean_vpc.pilot.id
  ssh_keys   = [digitalocean_ssh_key.operator.fingerprint]
  monitoring = true
  backups    = true
  tags       = var.tags

  user_data = templatefile("${path.module}/cloud-init.yaml", {
    ssh_public_key = var.ssh_public_key
    admin_cidr     = var.admin_cidr
  })

  lifecycle {
    prevent_destroy = true
  }
}

resource "digitalocean_firewall" "pilot" {
  name        = "${var.project_name}-firewall"
  droplet_ids = [digitalocean_droplet.pilot.id]

  inbound_rule {
    protocol         = "tcp"
    port_range       = "22"
    source_addresses = [var.admin_cidr]
  }

  inbound_rule {
    protocol         = "tcp"
    port_range       = "80"
    source_addresses = ["0.0.0.0/0", "::/0"]
  }

  inbound_rule {
    protocol         = "tcp"
    port_range       = "443"
    source_addresses = ["0.0.0.0/0", "::/0"]
  }

  outbound_rule {
    protocol              = "tcp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }

  outbound_rule {
    protocol              = "udp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }

  outbound_rule {
    protocol              = "icmp"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }
}

resource "digitalocean_database_cluster" "postgres" {
  count      = var.enable_managed_postgres ? 1 : 0
  name       = "${var.project_name}-postgres"
  engine     = "pg"
  version    = "16"
  size       = "db-s-1vcpu-1gb"
  region     = var.region
  node_count = 1
  tags       = var.tags
}

resource "digitalocean_database_firewall" "postgres" {
  count      = var.enable_managed_postgres ? 1 : 0
  cluster_id = digitalocean_database_cluster.postgres[0].id

  rule {
    type  = "droplet"
    value = digitalocean_droplet.pilot.id
  }
}

resource "digitalocean_spaces_bucket" "assets" {
  count  = var.enable_spaces ? 1 : 0
  name   = var.spaces_bucket_name
  region = var.region

  lifecycle {
    precondition {
      condition = (
        length(var.spaces_bucket_name) >= 3 &&
        length(var.spaces_bucket_name) <= 63 &&
        can(regex("^[a-z0-9][a-z0-9.-]*[a-z0-9]$", var.spaces_bucket_name)) &&
        !strcontains(var.spaces_bucket_name, "..")
      )
      error_message = "When Spaces is enabled, spaces_bucket_name must be 3-63 characters, lowercase DNS-compatible text, and must not contain consecutive periods."
    }
  }
}
