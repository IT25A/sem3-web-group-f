package de.it25a.planebook.persistence.plane

import de.it25a.planebook.persistence.plane.type.PlaneTypeTable
import org.jetbrains.exposed.v1.core.ReferenceOption
import org.jetbrains.exposed.v1.core.Table

object PlaneTable : Table("planes") {
    val registration = varchar("registration", 6)
    val type = reference("type", PlaneTypeTable.icaoName, onDelete = ReferenceOption.RESTRICT)

    override val primaryKey = PrimaryKey(registration)
}
