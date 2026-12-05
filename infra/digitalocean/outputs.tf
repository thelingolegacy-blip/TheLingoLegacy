output "droplet_name" {
  value = digitalocean_droplet.pilot.name
}

output "droplet_ipv4" {
  value = digitalocean_droplet.pilot.ipv4_address
}

output "vpc_id" {
  value = digitalocean_vpc.pilot.id
}

output "ssh_user" {
  value = "lingoops"
}

output "ssh_command" {
  value = "ssh lingoops@${digitalocean_droplet.pilot.ipv4_address}"
}

output "managed_postgres_host" {
  value     = try(digitalocean_database_cluster.postgres[0].host, null)
  sensitive = true
}

output "spaces_bucket" {
  value = try(digitalocean_spaces_bucket.assets[0].name, null)
}
