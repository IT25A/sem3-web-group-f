package de.it25a.planebook.persistence.plane.type

import org.jetbrains.exposed.v1.core.Table

object PlaneTypeTable : Table("plane_type") {
    val icaoName = varchar("icao_name", 10)
    val manufacturer = varchar("manu", 42)

    override val primaryKey = PrimaryKey(icaoName)
}